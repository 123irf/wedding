from django.db import migrations


PRODUCT_MARKETPLACE_METADATA = {
    'embroidered-bridal-lehenga': {
        'audience': 'bride',
        'category_slug': 'bridal-wear',
        'category_name': 'Bridal Wear',
        'event_slug': 'wedding',
        'event_name': 'Wedding Day',
        'listing_type': 'product',
        'is_customizable': True,
    },
    'embroidered-sherwani': {
        'audience': 'groom',
        'category_slug': 'groom-wear',
        'category_name': 'Groom Wear',
        'event_slug': 'wedding',
        'event_name': 'Wedding Day',
        'listing_type': 'product',
        'is_customizable': True,
    },
    'kundan-necklace-set': {
        'audience': 'bride',
        'category_slug': 'jewellery',
        'category_name': 'Jewellery',
        'event_slug': 'wedding',
        'event_name': 'Wedding Day',
        'listing_type': 'product',
        'is_customizable': False,
    },
    'embellished-heels': {
        'audience': 'bride',
        'category_slug': 'footwear',
        'category_name': 'Footwear',
        'event_slug': 'reception',
        'event_name': 'Reception',
        'listing_type': 'product',
        'is_customizable': False,
    },
    'designer-saree': {
        'audience': 'bride',
        'category_slug': 'bridal-wear',
        'category_name': 'Bridal Wear',
        'event_slug': 'reception',
        'event_name': 'Reception',
        'listing_type': 'product',
        'is_customizable': False,
    },
    'mens-mojari': {
        'audience': 'groom',
        'category_slug': 'footwear',
        'category_name': 'Footwear',
        'event_slug': 'sangeet',
        'event_name': 'Sangeet',
        'listing_type': 'product',
        'is_customizable': False,
    },
    'luxury-oud-perfume': {
        'audience': 'groom',
        'category_slug': 'grooming',
        'category_name': 'Grooming',
        'event_slug': 'engagement',
        'event_name': 'Engagement',
        'listing_type': 'product',
        'is_customizable': False,
    },
    'floral-mandap-decor': {
        'audience': 'couple',
        'category_slug': 'decor-services',
        'category_name': 'Decor Services',
        'event_slug': 'wedding',
        'event_name': 'Wedding Day',
        'listing_type': 'service',
        'is_customizable': True,
    },
}


def apply_marketplace_metadata(apps, schema_editor):
    Product = apps.get_model('catalog', 'Product')

    for slug, metadata in PRODUCT_MARKETPLACE_METADATA.items():
        Product.objects.filter(slug=slug).update(**metadata)


def reset_marketplace_metadata(apps, schema_editor):
    Product = apps.get_model('catalog', 'Product')

    Product.objects.filter(slug__in=PRODUCT_MARKETPLACE_METADATA).update(
        audience='couple',
        category_slug='wedding-essentials',
        category_name='Wedding Essentials',
        event_slug='wedding',
        event_name='Wedding Day',
        listing_type='product',
        is_customizable=False,
    )


class Migration(migrations.Migration):
    dependencies = [
        ('catalog', '0003_add_marketplace_catalog_fields'),
    ]

    operations = [
        migrations.RunPython(apply_marketplace_metadata, reset_marketplace_metadata),
    ]
