from decimal import Decimal, ROUND_HALF_UP

from django.db import models
from django.utils.text import slugify


class Product(models.Model):
    class Audience(models.TextChoices):
        BRIDE = 'bride', 'Bride'
        GROOM = 'groom', 'Groom'
        COUPLE = 'couple', 'Couple'

    class BadgeTone(models.TextChoices):
        WARM = 'warm', 'Warm'
        SAGE = 'sage', 'Sage'
        LILAC = 'lilac', 'Lilac'

    class MediaType(models.TextChoices):
        PHOTO = 'photo', 'Photo'
        SCENE = 'scene', 'Scene'

    class ActionType(models.TextChoices):
        CART = 'cart', 'Cart'
        SINGLE = 'single', 'Single'

    class ListingType(models.TextChoices):
        PRODUCT = 'product', 'Product'
        SERVICE = 'service', 'Service'

    collection_slug = models.SlugField(default='wedding-collection', db_index=True)
    collection_name = models.CharField(max_length=120, default='Wedding Collection')
    collection_subtitle = models.CharField(
        max_length=200,
        default='Handpicked styles for your big day',
    )
    audience = models.CharField(
        max_length=16,
        choices=Audience.choices,
        default=Audience.COUPLE,
        db_index=True,
    )
    category_slug = models.SlugField(default='wedding-essentials', db_index=True)
    category_name = models.CharField(max_length=120, default='Wedding Essentials')
    event_slug = models.SlugField(default='wedding', db_index=True)
    event_name = models.CharField(max_length=120, default='Wedding Day')
    listing_type = models.CharField(
        max_length=16,
        choices=ListingType.choices,
        default=ListingType.PRODUCT,
        db_index=True,
    )
    is_customizable = models.BooleanField(default=False)
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True, blank=True)
    details = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    original_price = models.DecimalField(max_digits=10, decimal_places=2)
    rating = models.DecimalField(max_digits=2, decimal_places=1)
    reviews_count = models.PositiveIntegerField(default=0)
    sold_count_label = models.CharField(max_length=50)
    badge = models.CharField(max_length=40)
    badge_tone = models.CharField(
        max_length=16,
        choices=BadgeTone.choices,
        default=BadgeTone.WARM,
    )
    badge_icon = models.CharField(max_length=32, blank=True, default='sparkles')
    media_type = models.CharField(
        max_length=16,
        choices=MediaType.choices,
        default=MediaType.PHOTO,
    )
    tone = models.CharField(max_length=32)
    image_url = models.URLField(blank=True)
    image_position = models.CharField(max_length=50, blank=True)
    scene = models.CharField(max_length=32, blank=True)
    scene_note = models.CharField(max_length=120, blank=True)
    icon = models.CharField(max_length=32, blank=True)
    action_type = models.CharField(
        max_length=16,
        choices=ActionType.choices,
        default=ActionType.CART,
    )
    cta_label = models.CharField(max_length=40, default='Add to Cart')
    cta_icon = models.CharField(max_length=32, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    @property
    def discount_percentage(self):
        if not self.original_price:
            return 0

        if self.original_price <= 0:
            return 0

        ratio = ((self.original_price - self.price) / self.original_price) * Decimal('100')
        return int(ratio.quantize(Decimal('1'), rounding=ROUND_HALF_UP))

    @property
    def discount_label(self):
        return f'{self.discount_percentage}% OFF'

    @property
    def price_display(self):
        return f'Rs {self.price:,.0f}'

    @property
    def original_price_display(self):
        return f'Rs {self.original_price:,.0f}'
