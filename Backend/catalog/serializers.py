from rest_framework import serializers
from django.utils.text import slugify

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    price_amount = serializers.DecimalField(source='price', max_digits=10, decimal_places=2, read_only=True)
    original_price_amount = serializers.DecimalField(
        source='original_price',
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )
    price = serializers.CharField(source='price_display', read_only=True)
    original_price = serializers.CharField(source='original_price_display', read_only=True)
    discount = serializers.CharField(source='discount_label', read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    reviews = serializers.IntegerField(source='reviews_count', read_only=True)
    sold = serializers.CharField(source='sold_count_label', read_only=True)
    media = serializers.CharField(source='media_type', read_only=True)
    action = serializers.CharField(source='action_type', read_only=True)
    cta = serializers.CharField(source='cta_label', read_only=True)
    audience_label = serializers.CharField(source='get_audience_display', read_only=True)
    listing_type_label = serializers.CharField(source='get_listing_type_display', read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'slug',
            'collection_slug',
            'collection_name',
            'collection_subtitle',
            'audience',
            'audience_label',
            'category_slug',
            'category_name',
            'event_slug',
            'event_name',
            'listing_type',
            'listing_type_label',
            'is_customizable',
            'name',
            'details',
            'price',
            'price_amount',
            'original_price',
            'original_price_amount',
            'discount',
            'discount_percentage',
            'rating',
            'reviews',
            'sold',
            'badge',
            'badge_tone',
            'badge_icon',
            'media',
            'tone',
            'image_url',
            'image_position',
            'scene',
            'scene_note',
            'icon',
            'action',
            'cta',
            'cta_icon',
            'sort_order',
            'is_active',
        ]


class CollectionSerializer(serializers.Serializer):
    slug = serializers.CharField()
    name = serializers.CharField()
    subtitle = serializers.CharField()
    product_count = serializers.IntegerField()


class CatalogFilterOptionSerializer(serializers.Serializer):
    slug = serializers.CharField()
    name = serializers.CharField()
    count = serializers.IntegerField()


class CatalogChoiceOptionSerializer(serializers.Serializer):
    value = serializers.CharField()
    label = serializers.CharField()
    count = serializers.IntegerField()


class CatalogDiscoverySerializer(serializers.Serializer):
    collection_slug = serializers.CharField()
    collection_name = serializers.CharField()
    collection_subtitle = serializers.CharField()
    total_products = serializers.IntegerField()
    audiences = CatalogChoiceOptionSerializer(many=True)
    categories = CatalogFilterOptionSerializer(many=True)
    events = CatalogFilterOptionSerializer(many=True)
    listing_types = CatalogChoiceOptionSerializer(many=True)


class AdminProductMutationSerializer(serializers.ModelSerializer):
    slug = serializers.SlugField(required=False, allow_blank=True)
    collection_slug = serializers.SlugField(required=False, allow_blank=True)
    category_slug = serializers.SlugField(required=False, allow_blank=True)
    event_slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = [
            'slug',
            'collection_slug',
            'collection_name',
            'collection_subtitle',
            'audience',
            'category_slug',
            'category_name',
            'event_slug',
            'event_name',
            'listing_type',
            'is_customizable',
            'name',
            'details',
            'price',
            'original_price',
            'rating',
            'reviews_count',
            'sold_count_label',
            'badge',
            'badge_tone',
            'badge_icon',
            'media_type',
            'tone',
            'image_url',
            'image_position',
            'scene',
            'scene_note',
            'icon',
            'action_type',
            'cta_label',
            'cta_icon',
            'sort_order',
            'is_active',
        ]

    def validate(self, attrs):
        attrs = super().validate(attrs)

        if not attrs.get('slug'):
            attrs.pop('slug', None)

        collection_name = attrs.get('collection_name') or getattr(self.instance, 'collection_name', '')
        category_name = attrs.get('category_name') or getattr(self.instance, 'category_name', '')
        event_name = attrs.get('event_name') or getattr(self.instance, 'event_name', '')
        name = attrs.get('name') or getattr(self.instance, 'name', '')

        if not attrs.get('collection_slug') and collection_name:
            attrs['collection_slug'] = slugify(collection_name)

        if not attrs.get('category_slug') and category_name:
            attrs['category_slug'] = slugify(category_name)

        if not attrs.get('event_slug') and event_name:
            attrs['event_slug'] = slugify(event_name)

        if not attrs.get('slug') and name:
            attrs['slug'] = slugify(name)

        return attrs

    def to_representation(self, instance):
        return ProductSerializer(instance, context=self.context).data
