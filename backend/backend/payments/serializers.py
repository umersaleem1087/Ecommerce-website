from rest_framework import serializers
from .models import Payment, PaymentStatus, PaymentMethod


class PaymentSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'order_number', 'transaction_id',
            'payment_method', 'payment_method_display',
            'status', 'status_display', 'amount', 'currency',
            'card_last_four', 'card_brand',
            'created_at', 'updated_at', 'paid_at'
        ]
        read_only_fields = [
            'id', 'transaction_id', 'amount', 'currency',
            'created_at', 'updated_at', 'paid_at'
        ]


class PaymentCreateSerializer(serializers.Serializer):
    """Serializer for creating a payment."""
    order_id = serializers.IntegerField(required=True)
    payment_method = serializers.ChoiceField(choices=PaymentMethod.choices)

    # Card fields (optional, only for card payments)
    card_number = serializers.CharField(required=False, allow_blank=True)
    card_expiry = serializers.CharField(required=False, allow_blank=True)
    card_cvv = serializers.CharField(required=False, allow_blank=True)
    card_holder = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data):
        if data['payment_method'] == PaymentMethod.CARD:
            if not data.get('card_number'):
                raise serializers.ValidationError({
                    'card_number': 'Card number is required for card payment.'
                })
            if not data.get('card_expiry'):
                raise serializers.ValidationError({
                    'card_expiry': 'Card expiry is required for card payment.'
                })
            if not data.get('card_cvv'):
                raise serializers.ValidationError({
                    'card_cvv': 'CVV is required for card payment.'
                })
        return data


class PaymentProcessSerializer(serializers.Serializer):
    """Serializer for processing a payment (simulated)."""
    payment_id = serializers.IntegerField(required=True)
    simulate_success = serializers.BooleanField(default=True)


class PaymentListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing payments."""
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    customer_email = serializers.CharField(source='order.user.email', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'order_number', 'customer_email',
            'transaction_id', 'payment_method', 'payment_method_display',
            'status', 'status_display', 'amount', 'created_at'
        ]
