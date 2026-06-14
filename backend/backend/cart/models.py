from django.db import models
from django.contrib.auth import get_user_model
from products.models import Product

User = get_user_model()


class Cart(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='cart'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cart_cart'
        ordering = ['-updated_at']

    def __str__(self):
        return f"Cart for {self.user.email}"

    @property
    def total_items(self):
        """Get total number of items in cart."""
        return sum(item.quantity for item in self.items.all())

    @property
    def total_price(self):
        """Get total price of all items in cart."""
        return sum(item.subtotal for item in self.items.all())

    @property
    def item_count(self):
        """Get count of unique products in cart."""
        return self.items.count()


class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name='items'
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='cart_items'
    )
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'cart_cartitem'
        ordering = ['-updated_at']
        unique_together = ['cart', 'product']  # Prevent duplicate products in cart

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"

    @property
    def subtotal(self):
        """Calculate subtotal for this item."""
        return self.product.current_price * self.quantity

    @property
    def product_name(self):
        return self.product.name

    @property
    def product_image(self):
        if self.product.image:
            return self.product.image.url
        return None

    @property
    def product_price(self):
        return self.product.current_price

    @property
    def product_stock(self):
        return self.product.stock

    def clean(self):
        """Validate quantity doesn't exceed stock."""
        from django.core.exceptions import ValidationError
        if self.quantity > self.product.stock:
            raise ValidationError(
                f"Quantity exceeds available stock. Available: {self.product.stock}"
            )

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)
