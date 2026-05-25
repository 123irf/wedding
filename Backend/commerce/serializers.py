from django.db import transaction
from rest_framework import serializers

from catalog.models import Product
from catalog.serializers import ProductSerializer

from .models import Cart, CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    line_total = serializers.CharField(source='line_total_display', read_only=True)
    line_total_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = [
            'id',
            'product',
            'quantity',
            'selected_size',
            'line_total',
            'line_total_amount',
        ]


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    item_count = serializers.IntegerField(source='items_count', read_only=True)
    subtotal = serializers.CharField(source='subtotal_display', read_only=True)
    subtotal_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'item_count', 'subtotal', 'subtotal_amount', 'items', 'updated_at']


class AddCartItemSerializer(serializers.Serializer):
    product_slug = serializers.SlugField()
    quantity = serializers.IntegerField(min_value=1, max_value=10, default=1)
    selected_size = serializers.CharField(max_length=16, required=False, allow_blank=True)

    def validate_product_slug(self, value):
        try:
            return Product.objects.get(slug=value, is_active=True)
        except Product.DoesNotExist as exc:
            raise serializers.ValidationError('This product is not available.') from exc

    def validate(self, attrs):
        product = attrs['product_slug']
        selected_size = attrs.get('selected_size', '').strip().upper()

        if product.listing_type == Product.ListingType.SERVICE:
            selected_size = ''

        attrs['product'] = product
        attrs['selected_size'] = selected_size
        return attrs


class UpdateCartItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=10)


class OrderItemSerializer(serializers.ModelSerializer):
    unit_price_display = serializers.CharField(read_only=True)
    line_total_display = serializers.CharField(read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product_slug',
            'product_name',
            'product_details',
            'selected_size',
            'quantity',
            'unit_price',
            'unit_price_display',
            'line_total',
            'line_total_display',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    subtotal_display = serializers.CharField(read_only=True)
    shipping_fee_display = serializers.CharField(read_only=True)
    total_display = serializers.CharField(read_only=True)
    items_count = serializers.IntegerField(read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'order_number',
            'status',
            'status_label',
            'full_name',
            'email',
            'phone',
            'address_line',
            'city',
            'state',
            'postal_code',
            'notes',
            'subtotal',
            'subtotal_display',
            'shipping_fee',
            'shipping_fee_display',
            'total',
            'total_display',
            'items_count',
            'items',
            'created_at',
        ]


class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)
    address_line = serializers.CharField(max_length=200)
    city = serializers.CharField(max_length=120)
    state = serializers.CharField(max_length=120)
    postal_code = serializers.CharField(max_length=20)
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, attrs):
        attrs = super().validate(attrs)
        cart = self.context['cart']

        if not cart.items.exists():
            raise serializers.ValidationError({'detail': 'Your cart is empty.'})

        return attrs

    @transaction.atomic
    def create_order(self):
        cart = self.context['cart']
        user = self.context['request'].user
        validated_data = self.validated_data
        cart_items = list(cart.items.select_related('product'))
        subtotal = cart.subtotal_amount
        shipping_fee = 0
        total = subtotal + shipping_fee

        order = Order.objects.create(
            user=user,
            full_name=validated_data['full_name'].strip(),
            email=validated_data['email'],
            phone=validated_data['phone'].strip(),
            address_line=validated_data['address_line'].strip(),
            city=validated_data['city'].strip(),
            state=validated_data['state'].strip(),
            postal_code=validated_data['postal_code'].strip(),
            notes=validated_data.get('notes', '').strip(),
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
        )

        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    product=item.product,
                    product_slug=item.product.slug,
                    product_name=item.product.name,
                    product_details=item.product.details,
                    selected_size=item.selected_size,
                    quantity=item.quantity,
                    unit_price=item.product.price,
                    line_total=item.line_total_amount,
                )
                for item in cart_items
            ]
        )

        cart.items.all().delete()
        return order
