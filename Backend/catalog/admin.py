from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'audience',
        'category_name',
        'event_name',
        'listing_type',
        'collection_name',
        'price',
        'original_price',
        'rating',
        'badge',
        'is_customizable',
        'is_active',
        'sort_order',
    )
    list_filter = (
        'collection_slug',
        'audience',
        'category_slug',
        'event_slug',
        'listing_type',
        'is_customizable',
        'badge_tone',
        'media_type',
        'is_active',
    )
    search_fields = (
        'name',
        'slug',
        'details',
        'collection_name',
        'category_name',
        'event_name',
    )
    ordering = ('sort_order', 'name')
    prepopulated_fields = {'slug': ('name',)}
