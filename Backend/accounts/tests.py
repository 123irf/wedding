from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


User = get_user_model()


class AuthApiTests(APITestCase):
    def test_register_returns_user_and_tokens(self):
        response = self.client.post(
            reverse('accounts:register'),
            {
                'full_name': 'Aisha Khan',
                'email': 'aisha@example.com',
                'password': 'BridalDay123!',
                'confirm_password': 'BridalDay123!',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['full_name'], 'Aisha Khan')
        self.assertEqual(response.data['user']['email'], 'aisha@example.com')
        self.assertTrue(User.objects.filter(email='aisha@example.com').exists())

    def test_register_rejects_duplicate_email(self):
        User.objects.create_user(
            username='same@example.com',
            email='same@example.com',
            password='WeddingDay123!',
        )

        response = self.client.post(
            reverse('accounts:register'),
            {
                'full_name': 'Same Email',
                'email': 'same@example.com',
                'password': 'WeddingDay123!',
                'confirm_password': 'WeddingDay123!',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_login_returns_tokens_for_valid_credentials(self):
        User.objects.create_user(
            username='groom@example.com',
            email='groom@example.com',
            password='Sherwani123!',
            first_name='Groom',
            last_name='Singh',
        )

        response = self.client.post(
            reverse('accounts:login'),
            {
                'email': 'groom@example.com',
                'password': 'Sherwani123!',
            },
            format='json',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['full_name'], 'Groom Singh')

    def test_me_requires_valid_bearer_token(self):
        user = User.objects.create_user(
            username='bride@example.com',
            email='bride@example.com',
            password='Lehenga123!',
            first_name='Bride',
            last_name='Sharma',
        )

        login_response = self.client.post(
            reverse('accounts:login'),
            {
                'email': 'bride@example.com',
                'password': 'Lehenga123!',
            },
            format='json',
        )
        token = login_response.data['access']

        response = self.client.get(
            reverse('accounts:me'),
            HTTP_AUTHORIZATION=f'Bearer {token}',
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['id'], user.id)
        self.assertEqual(response.data['user']['email'], 'bride@example.com')
