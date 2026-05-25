from django.urls import path

from .views import CartItemDetailView, CartItemListCreateView, CartView, OrderListCreateView


app_name = 'commerce'

urlpatterns = [
    path('cart/', CartView.as_view(), name='cart-detail'),
    path('cart/items/', CartItemListCreateView.as_view(), name='cart-item-list'),
    path('cart/items/<int:item_id>/', CartItemDetailView.as_view(), name='cart-item-detail'),
    path('orders/', OrderListCreateView.as_view(), name='order-list'),
]
