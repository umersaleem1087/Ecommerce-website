from django.contrib import admin
from .models import Order, OrderItem, OrderStatusHistory


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['subtotal', 'created_at']


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    readonly_fields = ['created_at']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        'order_number', 'user', 'status', 'total',
        'item_count', 'created_at'
    ]
    list_filter = [
        'status', 'created_at', 'updated_at'
    ]
    search_fields = ['order_number', 'user__email', 'full_name']
    list_editable = ['status']
    inlines = [OrderItemInline, OrderStatusHistoryInline]
    readonly_fields = [
        'order_number', 'subtotal', 'shipping_cost',
        'tax', 'discount', 'total', 'created_at', 'updated_at'
    ]
    date_hierarchy = 'created_at'
    fieldsets = (
        ('Order Info', {
            'fields': ('order_number', 'user', 'status')
        }),
        ('Shipping Details', {
            'fields': ('full_name', 'phone', 'address', 'city', 'postal_code', 'country')
        }),
        ('Pricing', {
            'fields': ('subtotal', 'shipping_cost', 'tax', 'discount', 'total')
        }),
        ('Tracking', {
            'fields': ('tracking_number', 'shipped_at', 'delivered_at')
        }),
        ('Other', {
            'fields': ('notes', 'created_at', 'updated_at')
        }),
    )


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'product_name', 'quantity', 'subtotal', 'created_at']
    list_filter = ['created_at']
    search_fields = ['order__order_number', 'product_name']


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ['order', 'old_status', 'new_status', 'changed_by', 'created_at']
    list_filter = ['new_status', 'created_at']
    search_fields = ['order__order_number']
    readonly_fields = ['created_at']
