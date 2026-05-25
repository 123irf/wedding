from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from catalog.models import Product


User = get_user_model()


class CommerceApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='shopper@example.com',
            email='shopper@example.com',
            password='WeddingShop123!',
            first_name='Shopper',
            last_name='Demo',
        )
        login_response = self.client.post(
            reverse('accounts:login'),
            {
                'email': 'shopper@example.com',
                'password': 'WeddingShop123!',
            },
            format='json',
        )
        self.auth_headers = {
            'HTTP_AUTHORIZATION': f"Bearer {login_response.data['access']}",
        }
        self.product = Product.objects.get(slug='embroidered-bridal-lehenga')

    def test_cart_requires_authentication(self):
        response = self.client.get(reverse('commerce:cart-detail'))

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_add_item_and_view_cart_totals(self):
        response = self.client.post(
            reverse('commerce:cart-item-list'),
            {
                'product_slug': self.product.slug,
                'quantity': 2,
                'selected_size': 'M',
            },
            format='json',
            **self.auth_headers,
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['item_count'], 2)
        self.assertEqual(len(response.data['items']), 1)
        self.assertEqual(response.data['items'][0]['selected_size'], 'M')
        self.assertEqual(response.data['subtotal'], 'Rs 49,998')

    def test_user_can_update_and_remove_cart_items(self):
        create_response = self.client.post(
            reverse('commerce:cart-item-list'),
            {
                'product_slug': self.product.slug,
                'quantity': 1,
            },
            format='json',
            **self.auth_headers,
        )
        item_id = create_response.data['items'][0]['id']

        update_response = self.client.patch(
            reverse('commerce:cart-item-detail', kwargs={'item_id': item_id}),
            {'quantity': 3},
            format='json',
            **self.auth_headers,
        )
        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.assertEqual(update_response.data['item_count'], 3)

        delete_response = self.client.delete(
            reverse('commerce:cart-item-detail', kwargs={'item_id': item_id}),
            **self.auth_headers,
        )
        self.assertEqual(delete_response.status_code, status.HTTP_200_OK)
        self.assertEqual(delete_response.data['item_count'], 0)
        self.assertEqual(delete_response.data['items'], [])

    def test_checkout_creates_order_and_clears_cart(self):
        self.client.post(
            reverse('commerce:cart-item-list'),
            {
                'product_slug': self.product.slug,
                'quantity': 1,
                'selected_size': 'M',
            },
            format='json',
            **self.auth_headers,
        )

        response = self.client.post(
            reverse('commerce:order-list'),
            {
                'full_name': 'Shopper Demo',
                'email': 'shopper@example.com',
                'phone': '9876543210',
                'address_line': '221 Wedding Street',
                'city': 'Hyderabad',
                'state': 'Telangana',
                'postal_code': '500001',
                'notes': 'Deliver before the ceremony week.',
            },
            format='json',
            **self.auth_headers,
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data['order_number'].startswith('WB'))
        self.assertEqual(response.data['items_count'], 1)
        self.assertEqual(len(response.data['items']), 1)
        self.assertEqual(response.data['items'][0]['product_slug'], self.product.slug)

        cart_response = self.client.get(reverse('commerce:cart-detail'), **self.auth_headers)
        self.assertEqual(cart_response.status_code, status.HTTP_200_OK)
        self.assertEqual(cart_response.data['item_count'], 0)
