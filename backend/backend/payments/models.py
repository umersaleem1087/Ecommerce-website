import uuid
from django.db import models
from orders.models import Order


class PaymentMethod(models.TextChoices):
    COD = 'cod', 'Cash on Delivery'
    CARD = 'card', 'Credit/Debit Card'


class PaymentStatus(models.TextChoices):
    PENDING = 'pending', 'Pending'
    PAID = 'paid', 'Paid'
    FAILED = 'failed', 'Failed'
    REFUNDED = 'refunded', 'Refunded'


class Payment(models.Model):
    order = models.OneToOneField(
        Order,
        on_delete=models.CASCADE,
        related_name='payment'
    )
    transaction_id = models.CharField(
        max_length=255,
        unique=True,
        editable=False
    )
    payment_method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices,
        default=PaymentMethod.COD
    )
    status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')

    # Card details (masked for security - simulated)
    card_last_four = models.CharField(max_length=4, blank=True, null=True)
    card_brand = models.CharField(max_length=50, blank=True, null=True)

    # Response data (for simulated processing)
    gateway_response = models.JSONField(blank=True, null=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    paid_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        db_table = 'payments_payment'
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment {self.transaction_id} for Order {self.order.order_number}"

    def generate_transaction_id(self):
        """Generate a unique transaction ID."""
        return f"TXN-{uuid.uuid4().hex[:16].upper()}"

    def save(self, *args, **kwargs):
        if not self.transaction_id:
            self.transaction_id = self.generate_transaction_id()
        super().save(*args, **kwargs)

    @property
    def status_display(self):
        return self.get_status_display()

    @property
    def payment_method_display(self):
        return self.get_payment_method_display()


class PaymentLog(models.Model):
    """Log payment events for debugging and auditing."""
    payment = models.ForeignKey(
        Payment,
        on_delete=models.CASCADE,
        related_name='logs'
    )
    event = models.CharField(max_length=255)
    details = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'payments_paymentlog'
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment Log - {self.event}"
