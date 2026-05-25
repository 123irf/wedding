from django.urls import path

from .views import (
    AdminProductDetailView,
    AdminProductListCreateView,
    CatalogDiscoveryView,
    CollectionDetailView,
    CollectionProductListView,
    HealthCheckView,
    ProductDetailView,
    ProductListView,
)


app_name = 'catalog'

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health'),
    path('admin/products/', AdminProductListCreateView.as_view(), name='admin-product-list'),
    path('admin/products/<slug:slug>/', AdminProductDetailView.as_view(), name='admin-product-detail'),
    path(
        'collections/<slug:collection_slug>/filters/',
        CatalogDiscoveryView.as_view(),
        name='collection-filters',
    ),
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<slug:slug>/', ProductDetailView.as_view(), name='product-detail'),
    path('collections/<slug:collection_slug>/', CollectionDetailView.as_view(), name='collection-detail'),
    path(
        'collections/<slug:collection_slug>/products/',
        CollectionProductListView.as_view(),
        name='collection-products',
    ),
]
