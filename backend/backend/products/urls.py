from django.urls import path
from .views import (
    ProductListView,
    AdminProductListView,
    ProductCreateView,
    ProductDetailView,
    ProductUpdateView,
    ProductDeleteView,
    product_stats,
)

urlpatterns = [
    # Public endpoints
    path('', ProductListView.as_view(), name='product-list'),
    path('slug/<str:slug>/', ProductDetailView.as_view(), name='product-detail'),
    path('stats/', product_stats, name='product-stats'),

    # Admin endpoints
    path('admin/all/', AdminProductListView.as_view(), name='admin-product-list'),
    path('admin/create/', ProductCreateView.as_view(), name='product-create'),
    path('admin/<int:id>/update/', ProductUpdateView.as_view(), name='product-update'),
    path('admin/<int:id>/delete/', ProductDeleteView.as_view(), name='product-delete'),
]
