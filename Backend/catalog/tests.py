from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Product


class ProductApiTests(APITestCase):
    admin_headers = {'HTTP_X_ADMIN_KEY': 'wedding-admin-demo-key'}

    def test_product_list_returns_seeded_products(self):
        response = self.client.get(reverse('catalog:product-list'))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), Product.objects.filter(is_active=True).count())
        self.assertEqual(response.data[0]['collection_slug'], 'wedding-collection')
        self.assertIn('audience', response.data[0])
        self.assertIn('category_slug', response.data[0])

    def test_collection_detail_returns_header_content(self):
        response = self.client.get(
            reverse('catalog:collection-detail', kwargs={'collection_slug': 'wedding-collection'})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Wedding Collection')
        self.assertEqual(response.data['product_count'], 8)

    def test_product_detail_returns_expected_discount_label(self):
        product = Product.objects.get(slug='embroidered-bridal-lehenga')

        response = self.client.get(reverse('catalog:product-detail', kwargs={'slug': product.slug}))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['discount'], '38% OFF')
        self.assertEqual(response.data['cta'], 'Add to Cart')
        self.assertTrue(response.data['is_customizable'])

    def test_product_list_can_filter_by_audience_and_category(self):
        response = self.client.get(
            reverse('catalog:product-list'),
            {
                'audience': 'bride',
                'category': 'bridal-wear',
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item['slug'] for item in response.data], ['embroidered-bridal-lehenga', 'designer-saree'])

    def test_collection_product_list_can_filter_customizable_listings(self):
        response = self.client.get(
            reverse('catalog:collection-products', kwargs={'collection_slug': 'wedding-collection'}),
            {'customizable': 'true'},
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item['slug'] for item in response.data],
            [
                'embroidered-bridal-lehenga',
                'embroidered-sherwani',
                'floral-mandap-decor',
            ],
        )

    def test_collection_filters_returns_discovery_metadata(self):
        response = self.client.get(
            reverse('catalog:collection-filters', kwargs={'collection_slug': 'wedding-collection'})
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['collection_name'], 'Wedding Collection')
        self.assertEqual(response.data['total_products'], 8)
        self.assertEqual(
            response.data['audiences'],
            [
                {'value': 'bride', 'label': 'Bride', 'count': 4},
                {'value': 'couple', 'label': 'Couple', 'count': 1},
                {'value': 'groom', 'label': 'Groom', 'count': 3},
            ],
        )
        self.assertEqual(
            response.data['listing_types'],
            [
                {'value': 'product', 'label': 'Product', 'count': 7},
                {'value': 'service', 'label': 'Service', 'count': 1},
            ],
        )

    def test_admin_product_list_requires_access_key(self):
        response = self.client.get(reverse('catalog:admin-product-list'))

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_create_product(self):
        payload = {
            'collection_name': 'Wedding Collection',
            'collection_subtitle': 'Handpicked styles for your big day',
            'audience': 'bride',
            'category_name': 'Cosmetics',
            'event_name': 'Mehendi',
            'listing_type': 'product',
            'is_customizable': False,
            'name': 'Bridal Glow Kit',
            'details': 'Beauty combo | Full glam essentials',
            'price': '2999.00',
            'original_price': '4499.00',
            'rating': '4.5',
            'reviews_count': 16,
            'sold_count_label': '150+ sold',
            'badge': 'New Arrival',
            'badge_tone': 'sage',
            'badge_icon': 'sparkles',
            'media_type': 'photo',
            'tone': 'blush',
            'image_url': 'https://example.com/glow-kit.jpg',
            'image_position': 'center center',
            'scene': '',
            'scene_note': '',
            'icon': '',
            'action_type': 'cart',
            'cta_label': 'Add to Cart',
            'cta_icon': '',
            'sort_order': 20,
            'is_active': True,
        }

        response = self.client.post(
            reverse('catalog:admin-product-list'),
            payload,
            format='json',
            **self.admin_headers,
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['slug'], 'bridal-glow-kit')
        self.assertEqual(response.data['category_slug'], 'cosmetics')
        self.assertEqual(response.data['event_slug'], 'mehendi')
        self.assertEqual(response.data['image_url'], 'https://example.com/glow-kit.jpg')

    def test_admin_can_update_product(self):
        product = Product.objects.get(slug='embroidered-bridal-lehenga')

        response = self.client.patch(
            reverse('catalog:admin-product-detail', kwargs={'slug': product.slug}),
            {
                'is_customizable': False,
                'image_url': 'https://example.com/lehenga.jpg',
                'scene_note': 'Made to measure available',
            },
            format='json',
            **self.admin_headers,
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data['is_customizable'])
        self.assertEqual(response.data['image_url'], 'https://example.com/lehenga.jpg')
        self.assertEqual(response.data['scene_note'], 'Made to measure available')
