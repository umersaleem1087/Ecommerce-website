from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.pagination import PageNumberPagination
from django_filters.rest_framework import DjangoFilterBackend
from django.db import models
from django.db.models import Q

from .models import Product
from .serializers import (
    ProductListSerializer,
    ProductDetailSerializer,
    ProductCreateUpdateSerializer
)
from accounts.permissions import IsAdminUser


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 100


class ProductListView(generics.ListAPIView):
    """List all active products with filtering, searching, and sorting."""
    serializer_class = ProductListSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'price', 'created_at', 'stock']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True).select_related('category')

        # Category filter
        category = self.request.query_params.get('category', '')
        if category:
            queryset = queryset.filter(category__slug=category)

        # Price range filter
        min_price = self.request.query_params.get('min_price', '')
        max_price = self.request.query_params.get('max_price', '')
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        # Stock filter
        in_stock = self.request.query_params.get('in_stock', '')
        if in_stock.lower() == 'true':
            queryset = queryset.filter(stock__gt=0)

        # Featured filter
        featured = self.request.query_params.get('featured', '')
        if featured.lower() == 'true':
            queryset = queryset.filter(featured=True)

        # Has discount filter
        has_discount = self.request.query_params.get('has_discount', '')
        if has_discount.lower() == 'true':
            queryset = queryset.filter(
                discount_price__isnull=False,
                discount_price__gt=0,
                discount_price__lt=models.F('price')
            )

        return queryset

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({
            'success': True,
            'message': 'Products retrieved successfully.',
            'data': response.data
        })



class AdminProductListView(generics.ListAPIView):
    """List all products for admin (including inactive)."""
    serializer_class = ProductListSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'price', 'created_at', 'stock']
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def get_queryset(self):
        queryset = Product.objects.all().select_related('category')

        # Status filter
        is_active = self.request.query_params.get('is_active', '')
        if is_active != '':
            queryset = queryset.filter(is_active=is_active.lower() == 'true')

        # Category filter
        category = self.request.query_params.get('category', '')
        if category:
            queryset = queryset.filter(category__id=category)

        # Stock filter
        in_stock = self.request.query_params.get('in_stock', '')
        if in_stock.lower() == 'true':
            queryset = queryset.filter(stock__gt=0)
        elif in_stock.lower() == 'false':
            queryset = queryset.filter(stock=0)

        # Featured filter
        featured = self.request.query_params.get('featured', '')
        if featured.lower() == 'true':
            queryset = queryset.filter(featured=True)

        return queryset.order_by('-created_at')

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        return Response({
            'success': True,
            'message': 'Products retrieved successfully.',
            'data': response.data
        })


class ProductCreateView(generics.CreateAPIView):
    """Create a new product (admin only)."""
    serializer_class = ProductCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response({
            'success': True,
            'message': 'Product created successfully.',
            'data': ProductDetailSerializer(product, context={'request': request}).data
        }, status=status.HTTP_201_CREATED)


class ProductDetailView(generics.RetrieveAPIView):
    """Get a single product by slug."""
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductDetailSerializer
    lookup_field = 'slug'

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, context={'request': request})
        return Response({
            'success': True,
            'message': 'Product retrieved successfully.',
            'data': serializer.data
        })


class ProductUpdateView(generics.UpdateAPIView):
    """Update a product (admin only)."""
    queryset = Product.objects.all()
    serializer_class = ProductCreateUpdateSerializer
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({
            'success': True,
            'message': 'Product updated successfully.',
            'data': ProductDetailSerializer(instance, context={'request': request}).data
        })


class ProductDeleteView(generics.DestroyAPIView):
    """Delete a product (admin only)."""
    queryset = Product.objects.all()
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        self.perform_destroy(instance)
        return Response({
            'success': True,
            'message': 'Product deleted successfully.',
            'data': {}
        }, status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
def product_stats(request):
    """Get product statistics."""
    total_products = Product.objects.count()
    active_products = Product.objects.filter(is_active=True).count()
    inactive_products = Product.objects.filter(is_active=False).count()
    out_of_stock = Product.objects.filter(stock=0).count()
    featured_products = Product.objects.filter(featured=True).count()
    with_discount = Product.objects.filter(
        discount_price__isnull=False,
        discount_price__gt=0
    ).count()

    return Response({
        'success': True,
        'message': 'Product stats retrieved successfully.',
        'data': {
            'total': total_products,
            'active': active_products,
            'inactive': inactive_products,
            'out_of_stock': out_of_stock,
            'featured': featured_products,
            'with_discount': with_discount,
        }
    })
