from django.urls import path
from .views import (
    OrderListView,
    OrderDetailView,
    CreateOrderView,
    UpdateOrderStatusView,
    CancelOrderView,
    order_stats,
)

urlpatterns = [
    # User endpoints
    path('', OrderListView.as_view(), name='order-list'),
    path('create/', CreateOrderView.as_view(), name='order-create'),
    path('<int:order_id>/', OrderDetailView.as_view(), name='order-detail'),
    path('<int:order_id>/cancel/', CancelOrderView.as_view(), name='order-cancel'),

    # Admin endpoints
    path('<int:order_id>/status/', UpdateOrderStatusView.as_view(), name='order-status-update'),
    path('stats/dashboard/', order_stats, name='order-stats'),
]
