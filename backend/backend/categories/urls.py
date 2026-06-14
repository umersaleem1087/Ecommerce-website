from django.urls import path
from .views import (
    CategoryListCreateView,
    CategoryDetailView,
    CategoryByIdView,
)

urlpatterns = [
    path('', CategoryListCreateView.as_view(), name='category-list'),
    path('slug/<str:slug>/', CategoryDetailView.as_view(), name='category-detail'),
    path('<int:id>/', CategoryByIdView.as_view(), name='category-detail-id'),
]
