from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.text import slugify

from categories.models import Category


class Product(models.Model):
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, blank=True)
    description = models.TextField()
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )
    discount_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0)]
    )
    stock = models.PositiveIntegerField(default=0)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        related_name='products',
        null=True,
        blank=True
    )
    image = models.ImageField(
        upload_to='products/',
        blank=True,
        null=True
    )
    is_active = models.BooleanField(default=True)
    featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'products_product'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_active']),
            models.Index(fields=['featured']),
            models.Index(fields=['category', 'is_active']),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.name)
            slug = base_slug
            counter = 1
            while Product.objects.filter(slug=slug).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        
        super().save(*args, **kwargs)

    @property
    def current_price(self):
        """Return discount price if available, otherwise regular price."""
        if self.discount_price and self.discount_price > 0:
            return self.discount_price
        return self.price

    @property
    def has_discount(self):
        """Check if product has an active discount."""
        return bool(self.discount_price and self.discount_price > 0 and self.discount_price < self.price)

    @property
    def discount_percentage(self):
        """Calculate discount percentage."""
        if self.has_discount:
            return round(((self.price - self.discount_price) / self.price) * 100, 2)
        return 0

    @property
    def in_stock(self):
        """Check if product is in stock."""
        return self.stock > 0

    @property
    def image_url(self):
        if self.image:
            return self.image.url
        return None

    def decrease_stock(self, quantity):
        """Decrease stock by given quantity."""
        if quantity > self.stock:
            raise ValueError(f"Insufficient stock. Available: {self.stock}")
        self.stock -= quantity
        self.save()

    def increase_stock(self, quantity):
        """Increase stock by given quantity."""
        self.stock += quantity
        self.save()


class ProductImage(models.Model):
    """Additional product images."""
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='additional_images'
    )
    image = models.ImageField(upload_to='products/gallery/')
    alt_text = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'products_productimage'
        ordering = ['created_at']

    def __str__(self):
        return f"Image for {self.product.name}"
