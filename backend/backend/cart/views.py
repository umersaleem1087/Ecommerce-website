from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Cart, CartItem
from .serializers import (
    CartSerializer,
    CartItemSerializer,
    CartItemAddSerializer,
    CartItemUpdateSerializer,
)
from products.models import Product


class GetCartView(APIView):
    """Get user's cart."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart, context={'request': request})
        return Response({
            'success': True,
            'message': 'Cart retrieved successfully.',
            'data': serializer.data
        })


class AddToCartView(APIView):
    """Add a product to cart."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CartItemAddSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product_id = serializer.validated_data['product_id']
        quantity = serializer.validated_data['quantity']

        # Get or create cart
        cart, created = Cart.objects.get_or_create(user=request.user)

        # Get product
        product = get_object_or_404(Product, id=product_id, is_active=True)

        # Check stock
        if quantity > product.stock:
            return Response({
                'success': False,
                'message': f'Only {product.stock} items available.',
                'data': {}
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get or create cart item
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )

        if not created:
            # Update quantity if item already exists
            new_quantity = cart_item.quantity + quantity
            if new_quantity > product.stock:
                return Response({
                    'success': False,
                    'message': f'Cannot add more. You already have {cart_item.quantity} in cart. Available stock: {product.stock}',
                    'data': {}
                }, status=status.HTTP_400_BAD_REQUEST)
            cart_item.quantity = new_quantity
            cart_item.save()

        return Response({
            'success': True,
            'message': 'Item added to cart successfully.',
            'data': CartItemSerializer(cart_item, context={'request': request}).data
        }, status=status.HTTP_201_CREATED)


class UpdateCartItemView(APIView):
    """Update cart item quantity."""
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request, item_id):
        serializer = CartItemUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Get cart
        cart = get_object_or_404(Cart, user=request.user)

        # Get cart item
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)

        new_quantity = serializer.validated_data['quantity']

        # Check stock
        if new_quantity > cart_item.product.stock:
            return Response({
                'success': False,
                'message': f'Only {cart_item.product.stock} items available.',
                'data': {}
            }, status=status.HTTP_400_BAD_REQUEST)

        cart_item.quantity = new_quantity
        cart_item.save()

        return Response({
            'success': True,
            'message': 'Cart item updated successfully.',
            'data': CartItemSerializer(cart_item, context={'request': request}).data
        })


class RemoveFromCartView(APIView):
    """Remove an item from cart."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, item_id):
        # Get cart
        cart = get_object_or_404(Cart, user=request.user)

        # Get cart item
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()

        return Response({
            'success': True,
            'message': 'Item removed from cart successfully.',
            'data': {}
        }, status=status.HTTP_204_NO_CONTENT)


class ClearCartView(APIView):
    """Clear all items from cart."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        # Get cart
        cart = get_object_or_404(Cart, user=request.user)

        # Delete all items
        cart.items.all().delete()

        return Response({
            'success': True,
            'message': 'Cart cleared successfully.',
            'data': {}
        }, status=status.HTTP_204_NO_CONTENT)


class CartCountView(APIView):
    """Get cart item count for the navbar."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        try:
            cart = Cart.objects.get(user=request.user)
            return Response({
                'success': True,
                'message': 'Cart count retrieved successfully.',
                'data': {
                    'total_items': cart.total_items,
                    'item_count': cart.item_count,
                    'total_price': cart.total_price
                }
            })
        except Cart.DoesNotExist:
            return Response({
                'success': True,
                'message': 'Cart is empty.',
                'data': {
                    'total_items': 0,
                    'item_count': 0,
                    'total_price': 0
                }
            })
