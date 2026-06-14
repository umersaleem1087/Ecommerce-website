from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.db import models
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
import random

from .models import Payment, PaymentStatus, PaymentMethod, PaymentLog
from .serializers import (
    PaymentSerializer,
    PaymentCreateSerializer,
    PaymentProcessSerializer,
    PaymentListSerializer,
)
from orders.models import Order, OrderStatus
from accounts.permissions import IsAdminUser


def get_or_create_payment(order):
    """Get existing payment or create a new one."""
    payment, created = Payment.objects.get_or_create(
        order=order,
        defaults={
            'amount': order.total,
            'payment_method': PaymentMethod.COD
        }
    )
    return payment


class CreatePaymentView(APIView):
    """Create a payment for an order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        order_id = serializer.validated_data['order_id']
        payment_method = serializer.validated_data['payment_method']

        # Get order
        if request.user.is_admin:
            order = get_object_or_404(Order, id=order_id)
        else:
            order = get_object_or_404(Order, id=order_id, user=request.user)

        # Check if order already has a completed payment
        try:
            existing_payment = Payment.objects.get(order=order)
            if existing_payment.status == PaymentStatus.PAID:
                return Response({
                    'success': False,
                    'message': 'Order is already paid.',
                    'data': PaymentSerializer(existing_payment).data
                }, status=status.HTTP_400_BAD_REQUEST)
        except Payment.DoesNotExist:
            pass

        # Create or update payment
        payment, created = Payment.objects.get_or_create(
            order=order,
            defaults={
                'amount': order.total,
                'payment_method': payment_method
            }
        )

        if not created:
            payment.payment_method = payment_method
            payment.save()

        # Extract card info if provided
        card_number = serializer.validated_data.get('card_number', '')
        if card_number and payment_method == PaymentMethod.CARD:
            payment.card_last_four = card_number[-4:] if len(card_number) >= 4 else ''
            payment.card_brand = get_card_brand(card_number)
            payment.save()

        return Response({
            'success': True,
            'message': 'Payment initiated successfully.',
            'data': PaymentSerializer(payment).data
        }, status=status.HTTP_201_CREATED)


def get_card_brand(card_number):
    """Determine card brand from card number."""
    if not card_number:
        return None
    
    card_number = card_number.replace(' ', '').replace('-', '')
    
    if card_number.startswith('4'):
        return 'Visa'
    elif card_number.startswith('5'):
        return 'Mastercard'
    elif card_number.startswith('3'):
        return 'Amex'
    elif card_number.startswith('6'):
        return 'Discover'
    return 'Unknown'


class ProcessPaymentView(APIView):
    """Process a payment (simulated)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentProcessSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        payment_id = serializer.validated_data['payment_id']
        simulate_success = serializer.validated_data.get('simulate_success', True)

        payment = get_object_or_404(Payment, id=payment_id)

        # Check permissions
        if not request.user.is_admin and payment.order.user != request.user:
            return Response({
                'success': False,
                'message': 'Permission denied.',
                'data': {}
            }, status=status.HTTP_403_FORBIDDEN)

        # Process payment (simulated)
        if simulate_success:
            payment.status = PaymentStatus.PAID
            payment.paid_at = timezone.now()
            
            # Update order status to processing
            order = payment.order
            if order.status == OrderStatus.PENDING:
                order.status = OrderStatus.PROCESSING
                order.save()
            
            # Log the payment
            PaymentLog.objects.create(
                payment=payment,
                event='Payment processed successfully',
                details={
                    'method': payment.payment_method,
                    'amount': str(payment.amount),
                    'simulated': True
                }
            )
        else:
            payment.status = PaymentStatus.FAILED
            
            PaymentLog.objects.create(
                payment=payment,
                event='Payment failed',
                details={
                    'method': payment.payment_method,
                    'amount': str(payment.amount),
                    'error': 'Simulated failure'
                }
            )

        payment.save()

        return Response({
            'success': simulate_success,
            'message': 'Payment processed successfully.' if simulate_success else 'Payment failed.',
            'data': PaymentSerializer(payment).data
        })


class PaymentDetailView(APIView):
    """Get payment details."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, payment_id):
        if request.user.is_admin:
            payment = get_object_or_404(Payment, id=payment_id)
        else:
            payment = get_object_or_404(Payment, id=payment_id, order__user=request.user)

        return Response({
            'success': True,
            'message': 'Payment retrieved successfully.',
            'data': PaymentSerializer(payment).data
        })


class PaymentByOrderView(APIView):
    """Get payment by order ID."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_id):
        if request.user.is_admin:
            order = get_object_or_404(Order, id=order_id)
        else:
            order = get_object_or_404(Order, id=order_id, user=request.user)

        try:
            payment = Payment.objects.get(order=order)
        except Payment.DoesNotExist:
            return Response({
                'success': False,
                'message': 'No payment found for this order.',
                'data': {}
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            'success': True,
            'message': 'Payment retrieved successfully.',
            'data': PaymentSerializer(payment).data
        })


class PaymentListView(generics.ListAPIView):
    """List all payments (admin only)."""
    serializer_class = PaymentListSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get_queryset(self):
        queryset = Payment.objects.all().select_related('order', 'order__user')

        # Filter by status
        status_filter = self.request.query_params.get('status', '')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        # Filter by method
        method = self.request.query_params.get('method', '')
        if method:
            queryset = queryset.filter(payment_method=method)

        # Search
        search = self.request.query_params.get('search', '')
        if search:
            queryset = queryset.filter(
                Q(transaction_id__icontains=search) |
                Q(order__order_number__icontains=search)
            )

        return queryset.order_by('-created_at')

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({
            'success': True,
            'message': 'Payments retrieved successfully.',
            'data': response.data
        })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def payment_stats(request):
    """Get payment statistics for admin dashboard."""
    total_payments = Payment.objects.count()
    pending_payments = Payment.objects.filter(status=PaymentStatus.PENDING).count()
    paid_payments = Payment.objects.filter(status=PaymentStatus.PAID).count()
    failed_payments = Payment.objects.filter(status=PaymentStatus.FAILED).count()
    refunded_payments = Payment.objects.filter(status=PaymentStatus.REFUNDED).count()

    # Revenue
    total_revenue = Payment.objects.filter(
        status=PaymentStatus.PAID
    ).aggregate(total=models.Sum('amount'))['total'] or 0

    # By payment method
    cod_count = Payment.objects.filter(payment_method=PaymentMethod.COD).count()
    card_count = Payment.objects.filter(payment_method=PaymentMethod.CARD).count()

    return Response({
        'success': True,
        'message': 'Payment stats retrieved successfully.',
        'data': {
            'total_payments': total_payments,
            'pending': pending_payments,
            'paid': paid_payments,
            'failed': failed_payments,
            'refunded': refunded_payments,
            'total_revenue': total_revenue,
            'by_method': {
                'cod': cod_count,
                'card': card_count
            }
        }
    })

