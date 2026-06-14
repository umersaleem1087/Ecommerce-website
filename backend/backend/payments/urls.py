from django.urls import path
from .views import (
    CreatePaymentView,
    ProcessPaymentView,
    PaymentDetailView,
    PaymentByOrderView,
    PaymentListView,
    payment_stats,
)

urlpatterns = [
    # User endpoints
    path('create/', CreatePaymentView.as_view(), name='payment-create'),
    path('process/', ProcessPaymentView.as_view(), name='payment-process'),
    path('<int:payment_id>/', PaymentDetailView.as_view(), name='payment-detail'),
    path('order/<int:order_id>/', PaymentByOrderView.as_view(), name='payment-by-order'),

    # Admin endpoints
    path('admin/all/', PaymentListView.as_view(), name='admin-payment-list'),
    path('stats/dashboard/', payment_stats, name='payment-stats'),
]
