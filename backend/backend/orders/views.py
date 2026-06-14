from rest_framework import generics, permissions, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.shortcuts import get_object_or_404
from django.db.models import Q, Sum, Count
from django.utils import timezone

from .models import Order, OrderItem, OrderStatus, OrderStatusHistory
from .serializers import (
    OrderListSerializer,
    OrderDetailSerializer,
    OrderCreateSerializer,
    OrderUpdateStatusSerializer,
    OrderItemSerializer,
)
from accounts.permissions import IsAdminUser
from cart.models import Cart


class OrderListView(APIView):
    """List orders for the authenticated user."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Admin sees all orders, users see only theirs
        if request.user.is_admin:
            queryset = Order.objects.all()
        else:
            queryset = Order.objects.filter(user=request.user)

        # Filter by status
        status_filter = request.query_params.get('status', '')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        # Search
        search = request.query_params.get('search', '')
        if search:
            queryset = queryset.filter(
                Q(order_number__icontains=search) |
                Q(full_name__icontains=search)
            )

        # Sorting
        ordering = request.query_params.get('ordering', '-created_at')
        if ordering:
            queryset = queryset.order_by(ordering)

        # Pagination
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 10))
        start = (page - 1) * page_size
        end = start + page_size
        total = queryset.count()
        queryset = queryset[start:end]

        serializer = OrderListSerializer(queryset, many=True)

        return Response({
            'success': True,
            'message': 'Orders retrieved successfully.',
            'data': {
                'results': serializer.data,
                'count': total,
                'page': page,
                'page_size': page_size,
                'total_pages': (total + page_size - 1) // page_size
            }
        })


class OrderDetailView(APIView):
    """Get a specific order."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_id):
        # Admin can see any order, users only their own
        if request.user.is_admin:
            order = get_object_or_404(Order, id=order_id)
        else:
            order = get_object_or_404(Order, id=order_id, user=request.user)

        serializer = OrderDetailSerializer(order)
        return Response({
            'success': True,
            'message': 'Order retrieved successfully.',
            'data': serializer.data
        })


class CreateOrderView(APIView):
    """Create an order from the cart."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Get user's cart
        try:
            cart = Cart.objects.get(user=request.user)
        except Cart.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Cart is empty.',
                'data': {}
            }, status=status.HTTP_400_BAD_REQUEST)

        cart_items = cart.items.all()
        if not cart_items.exists():
            return Response({
                'success': False,
                'message': 'Cart is empty.',
                'data': {}
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate stock for all items
        for item in cart_items:
            if item.quantity > item.product.stock:
                return Response({
                    'success': False,
                    'message': f'Not enough stock for {item.product.name}. Available: {item.product.stock}',
                    'data': {}
                }, status=status.HTTP_400_BAD_REQUEST)

        # Create order
        validated_data = serializer.validated_data
        order = Order.objects.create(
            user=request.user,
            full_name=validated_data['full_name'],
            phone=validated_data['phone'],
            address=validated_data['address'],
            city=validated_data['city'],
            postal_code=validated_data['postal_code'],
            country=validated_data['country'],
            notes=validated_data.get('notes', '')
        )

        # Create order items and decrease stock
        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_name=item.product.name,
                product_image=item.product.image.url if item.product.image else None,
                product_price=item.product.current_price,
                quantity=item.quantity,
                subtotal=item.product.current_price * item.quantity
            )

            # Decrease stock
            item.product.decrease_stock(item.quantity)

        # Calculate order totals
        order.save()  # This triggers calculate_totals

        # Clear cart
        cart.items.all().delete()

        # Create initial status history
        OrderStatusHistory.objects.create(
            order=order,
            new_status=OrderStatus.PENDING,
            notes='Order created'
        )

        return Response({
            'success': True,
            'message': 'Order created successfully.',
            'data': OrderDetailSerializer(order).data
        }, status=status.HTTP_201_CREATED)


class UpdateOrderStatusView(APIView):
    """Update order status (admin only)."""
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def put(self, request, order_id):
        order = get_object_or_404(Order, id=order_id)

        serializer = OrderUpdateStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['status']
        notes = serializer.validated_data.get('notes', '')
        tracking_number = serializer.validated_data.get('tracking_number', '')

        # Validate status transition
        valid_transitions = {
            OrderStatus.PENDING: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
            OrderStatus.PROCESSING: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
            OrderStatus.SHIPPED: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
            OrderStatus.DELIVERED: [],
            OrderStatus.CANCELLED: [],
        }

        if new_status not in valid_transitions.get(order.status, []):
            return Response({
                'success': False,
                'message': f'Cannot transition from {order.get_status_display()} to {dict(OrderStatus.choices)[new_status]}.',
                'data': {}
            }, status=status.HTTP_400_BAD_REQUEST)

        old_status = order.status

        # Update order
        order.status = new_status

        if tracking_number:
            order.tracking_number = tracking_number

        if new_status == OrderStatus.SHIPPED:
            order.shipped_at = timezone.now()

        if new_status == OrderStatus.DELIVERED:
            order.delivered_at = timezone.now()

        if new_status == OrderStatus.CANCELLED:
            # Restore stock for cancelled orders
            for item in order.items.all():
                if item.product:
                    item.product.increase_stock(item.quantity)

        order.save()

        # Create status history
        OrderStatusHistory.objects.create(
            order=order,
            old_status=old_status,
            new_status=new_status,
            notes=notes or f'Status changed from {old_status} to {new_status}',
            changed_by=request.user
        )

        return Response({
            'success': True,
            'message': f'Order status updated to {order.get_status_display()}.',
            'data': OrderDetailSerializer(order).data
        })


class CancelOrderView(APIView):
    """Cancel an order (users can cancel their own orders if pending/processing)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, order_id):
        if request.user.is_admin:
            order = get_object_or_404(Order, id=order_id)
        else:
            order = get_object_or_404(Order, id=order_id, user=request.user)

        if not order.can_cancel:
            return Response({
                'success': False,
                'message': 'This order cannot be cancelled.',
                'data': {}
            }, status=status.HTTP_400_BAD_REQUEST)

        old_status = order.status
        order.status = OrderStatus.CANCELLED
        order.save()

        # Restore stock
        for item in order.items.all():
            if item.product:
                item.product.increase_stock(item.quantity)

        # Create status history
        OrderStatusHistory.objects.create(
            order=order,
            old_status=old_status,
            new_status=OrderStatus.CANCELLED,
            notes='Order cancelled by user',
            changed_by=request.user
        )

        return Response({
            'success': True,
            'message': 'Order cancelled successfully.',
            'data': OrderDetailSerializer(order).data
        })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def order_stats(request):
    """Get order statistics for admin dashboard."""
    total_orders = Order.objects.count()
    pending_orders = Order.objects.filter(status=OrderStatus.PENDING).count()
    processing_orders = Order.objects.filter(status=OrderStatus.PROCESSING).count()
    shipped_orders = Order.objects.filter(status=OrderStatus.SHIPPED).count()
    delivered_orders = Order.objects.filter(status=OrderStatus.DELIVERED).count()
    cancelled_orders = Order.objects.filter(status=OrderStatus.CANCELLED).count()

    # Revenue from delivered orders
    total_revenue = Order.objects.filter(
        status=OrderStatus.DELIVERED
    ).aggregate(total=Sum('total'))['total'] or 0

    # Recent orders
    recent_orders = Order.objects.order_by('-created_at')[:5]
    recent_serializer = OrderListSerializer(recent_orders, many=True)

    return Response({
        'success': True,
        'message': 'Order stats retrieved successfully.',
        'data': {
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'processing_orders': processing_orders,
            'shipped_orders': shipped_orders,
            'delivered_orders': delivered_orders,
            'cancelled_orders': cancelled_orders,
            'total_revenue': total_revenue,
            'recent_orders': recent_serializer.data
        }
    })
