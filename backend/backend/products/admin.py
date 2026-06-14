from django.contrib import admin
from .models import Product, ProductImage


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    readonly_fields = ['created_at']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        'name', 'category', 'price', 'discount_price',
        'current_price', 'stock', 'in_stock', 'featured', 'is_active', 'created_at'
    ]
    list_filter = [
        'is_active', 'featured', 'category', 'created_at'
    ]
    search_fields = ['name', 'description']
    list_editable = ['featured', 'is_active']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [ProductImageInline]
    date_hierarchy = 'created_at'


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ['product', 'alt_text', 'created_at']
    list_filter = ['created_at']
    search_fields = ['product__name', 'alt_text']
