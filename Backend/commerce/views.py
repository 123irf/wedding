from django.http import Http404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem, Order
from .serializers import (
    AddCartItemSerializer,
    CartSerializer,
    CheckoutSerializer,
    OrderSerializer,
    UpdateCartItemSerializer,
)


def get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = get_or_create_cart(request.user)
        return Response(CartSerializer(cart).data)


class CartItemListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = get_or_create_cart(request.user)
        product = serializer.validated_data['product']
        quantity = serializer.validated_data['quantity']
        selected_size = serializer.validated_data['selected_size']

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            selected_size=selected_size,
            defaults={'quantity': quantity},
        )

        if not created:
            cart_item.quantity = min(cart_item.quantity + quantity, 10)
            cart_item.save(update_fields=['quantity', 'updated_at'])

        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self, request, item_id):
        try:
            return CartItem.objects.select_related('cart', 'product').get(
                id=item_id,
                cart__user=request.user,
            )
        except CartItem.DoesNotExist as exc:
            raise Http404('Cart item not found.') from exc

    def patch(self, request, item_id):
        cart_item = self.get_object(request, item_id)
        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart_item.quantity = serializer.validated_data['quantity']
        cart_item.save(update_fields=['quantity', 'updated_at'])
        return Response(CartSerializer(cart_item.cart).data)

    def delete(self, request, item_id):
        cart_item = self.get_object(request, item_id)
        cart = cart_item.cart
        cart_item.delete()
        return Response(CartSerializer(cart).data)


class OrderListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        queryset = Order.objects.filter(user=request.user).prefetch_related('items')
        return Response(OrderSerializer(queryset, many=True).data)

    def post(self, request):
        cart = get_or_create_cart(request.user)
        serializer = CheckoutSerializer(
            data=request.data,
            context={'request': request, 'cart': cart},
        )
        serializer.is_valid(raise_exception=True)
        order = serializer.create_order()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
