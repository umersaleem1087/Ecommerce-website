from rest_framework import serializers
from .models import Order, OrderItem, OrderStatus, OrderStatusHistory


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'product_name', 'product_image',
            'product_price', 'quantity', 'subtotal', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source='changed_by.full_name', read_only=True)

    class Meta:
        model = OrderStatusHistory
        fields = ['id', 'old_status', 'new_status', 'notes', 'changed_by_name', 'created_at']
        read_only_fields = ['id', 'created_at']


class OrderListSerializer(serializers.ModelSerializer):
    item_count = serializers.IntegerField(read_only=True)
    items_count = serializers.IntegerField(read_only=True)
    status_display = serializers.CharField(read_only=True)
    can_cancel = serializers.BooleanField(read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'status', 'status_display',
            'total', 'item_count', 'items_count', 'can_cancel',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'order_number', 'created_at', 'updated_at']


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    item_count = serializers.IntegerField(read_only=True)
    items_count = serializers.IntegerField(read_only=True)
    status_display = serializers.CharField(read_only=True)
    can_cancel = serializers.BooleanField(read_only=True)
    is_paid = serializers.BooleanField(read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_full_name = serializers.CharField(source='user.full_name', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'user', 'user_email', 'user_full_name',
            'full_name', 'phone', 'address', 'city', 'postal_code', 'country',
            'status', 'status_display', 'subtotal', 'shipping_cost', 'tax',
            'discount', 'total', 'notes', 'tracking_number',
            'shipped_at', 'delivered_at', 'items', 'status_history',
            'item_count', 'items_count', 'can_cancel', 'is_paid',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'order_number', 'subtotal', 'shipping_cost', 'tax',
            'discount', 'total', 'created_at', 'updated_at'
        ]


class OrderCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating orders from cart."""
    cart_id = serializers.IntegerField(required=False, write_only=True)

    class Meta:
        model = Order
        fields = [
            'cart_id', 'full_name', 'phone', 'address',
            'city', 'postal_code', 'country', 'notes'
        ]

    def validate(self, data):
        # Validate shipping fields
        required_fields = ['full_name', 'phone', 'address', 'city', 'postal_code', 'country']
        for field in required_fields:
            if not data.get(field):
                raise serializers.ValidationError({
                    field: f'{field.replace("_", " ").title()} is required.'
                })
        return data


class OrderUpdateStatusSerializer(serializers.Serializer):
    """Serializer for updating order status."""
    status = serializers.ChoiceField(choices=OrderStatus.choices)
    notes = serializers.CharField(required=False, allow_blank=True)
    tracking_number = serializers.CharField(required=False, allow_blank=True)

    def validate_status(self, value):
        valid_transitions = {
            'pending': ['processing', 'cancelled'],
            'processing': ['shipped', 'cancelled'],
            'shipped': ['delivered', 'cancelled'],
            'delivered': [],
            'cancelled': [],
        }
        # This validation would need current status, handled in view
        return value


class OrderSummarySerializer(serializers.Serializer):
    """Serializer for order summary statistics."""
    total_orders = serializers.IntegerField()
    pending_orders = serializers.IntegerField()
    processing_orders = serializers.IntegerField()
    shipped_orders = serializers.IntegerField()
    delivered_orders = serializers.IntegerField()
    cancelled_orders = serializers.IntegerField()
    total_revenue = serializers.DecimalField(max_digits=12, decimal_places=2)
