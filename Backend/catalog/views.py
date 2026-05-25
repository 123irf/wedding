import os
import secrets

from django.db.models import Count, Q
from django.http import Http404
from django.utils import timezone
from rest_framework import generics
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Product
from .serializers import (
    AdminProductMutationSerializer,
    CatalogDiscoverySerializer,
    CollectionSerializer,
    ProductSerializer,
)


class HealthCheckView(APIView):
    def get(self, request):
        return Response(
            {
                'status': 'ok',
                'service': 'wedding-django-backend',
                'timestamp': timezone.now(),
            }
        )


class AdminKeyPermission(permissions.BasePermission):
    message = 'A valid admin access key is required.'

    def has_permission(self, request, view):
        expected_key = os.getenv('DJANGO_ADMIN_API_KEY', 'wedding-admin-demo-key').strip()
        provided_key = request.headers.get('X-Admin-Key', '').strip()

        if not expected_key or not provided_key:
            return False

        return secrets.compare_digest(provided_key, expected_key)


def parse_bool_query_param(value):
    if value is None:
        return None

    normalized = value.strip().lower()
    if normalized in {'1', 'true', 'yes', 'on'}:
        return True
    if normalized in {'0', 'false', 'no', 'off'}:
        return False
    return None


class ProductFilterMixin:
    def apply_filters(self, queryset):
        audience = self.request.query_params.get('audience')
        if audience:
            queryset = queryset.filter(audience=audience)

        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category_slug=category)

        event = self.request.query_params.get('event')
        if event:
            queryset = queryset.filter(event_slug=event)

        listing_type = self.request.query_params.get('listing_type')
        if listing_type:
            queryset = queryset.filter(listing_type=listing_type)

        customizable = parse_bool_query_param(self.request.query_params.get('customizable'))
        if customizable is not None:
            queryset = queryset.filter(is_customizable=customizable)

        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(details__icontains=search)
                | Q(category_name__icontains=search)
                | Q(event_name__icontains=search)
            )

        return queryset.order_by('sort_order', 'name')


class ProductListView(ProductFilterMixin, generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)
        return self.apply_filters(queryset)


class AdminProductListCreateView(generics.ListCreateAPIView):
    authentication_classes = []
    permission_classes = [AdminKeyPermission]
    serializer_class = AdminProductMutationSerializer

    def get_queryset(self):
        return Product.objects.all().order_by('sort_order', 'name')


class AdminProductDetailView(generics.RetrieveUpdateAPIView):
    authentication_classes = []
    permission_classes = [AdminKeyPermission]
    serializer_class = AdminProductMutationSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.all()


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(is_active=True)


class CollectionDetailView(APIView):
    def get(self, request, collection_slug):
        queryset = Product.objects.filter(
            collection_slug=collection_slug,
            is_active=True,
        ).order_by('sort_order', 'name')

        first_product = queryset.first()
        if first_product is None:
            raise Http404('Collection not found.')

        payload = {
            'slug': collection_slug,
            'name': first_product.collection_name,
            'subtitle': first_product.collection_subtitle,
            'product_count': queryset.count(),
        }
        serializer = CollectionSerializer(payload)
        return Response(serializer.data)


class CollectionProductListView(ProductFilterMixin, generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.filter(
            collection_slug=self.kwargs['collection_slug'],
            is_active=True,
        )
        return self.apply_filters(queryset)


class CatalogDiscoveryView(APIView):
    def get(self, request, collection_slug='wedding-collection'):
        queryset = Product.objects.filter(
            collection_slug=collection_slug,
            is_active=True,
        )

        first_product = queryset.first()
        if first_product is None:
            raise Http404('Collection not found.')

        audience_groups = queryset.values('audience').annotate(count=Count('id')).order_by('audience')
        category_groups = queryset.values('category_slug', 'category_name').annotate(count=Count('id')).order_by(
            'category_name'
        )
        event_groups = queryset.values('event_slug', 'event_name').annotate(count=Count('id')).order_by(
            'event_name'
        )
        listing_type_groups = queryset.values('listing_type').annotate(count=Count('id')).order_by('listing_type')

        payload = {
            'collection_slug': collection_slug,
            'collection_name': first_product.collection_name,
            'collection_subtitle': first_product.collection_subtitle,
            'total_products': queryset.count(),
            'audiences': [
                {
                    'value': group['audience'],
                    'label': Product.Audience(group['audience']).label,
                    'count': group['count'],
                }
                for group in audience_groups
            ],
            'categories': [
                {
                    'slug': group['category_slug'],
                    'name': group['category_name'],
                    'count': group['count'],
                }
                for group in category_groups
            ],
            'events': [
                {
                    'slug': group['event_slug'],
                    'name': group['event_name'],
                    'count': group['count'],
                }
                for group in event_groups
            ],
            'listing_types': [
                {
                    'value': group['listing_type'],
                    'label': Product.ListingType(group['listing_type']).label,
                    'count': group['count'],
                }
                for group in listing_type_groups
            ],
        }
        serializer = CatalogDiscoverySerializer(payload)
        return Response(serializer.data)
