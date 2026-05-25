from decimal import Decimal

from django.conf import settings
from django.db import models
from django.utils import timezone

from catalog.models import Product


def format_rupees(amount):
    return f'Rs {amount:,.0f}'


class Cart(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f'{self.user.email} cart'

    @property
    def items_count(self):
        return sum(item.quantity for item in self.items.select_related('product').all())

    @property
    def subtotal_amount(self):
        return sum((item.line_total_amount for item in self.items.select_related('product').all()), Decimal('0.00'))

    @property
    def subtotal_display(self):
        return format_rupees(self.subtotal_amount)


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='cart_items')
    quantity = models.PositiveIntegerField(default=1)
    selected_size = models.CharField(max_length=16, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['cart', 'product', 'selected_size'],
                name='unique_cart_product_size',
            )
        ]

    def __str__(self):
        size_label = f' ({self.selected_size})' if self.selected_size else ''
        return f'{self.product.name}{size_label} x {self.quantity}'

    @property
    def line_total_amount(self):
        return self.product.price * self.quantity

    @property
    def line_total_display(self):
        return format_rupees(self.line_total_amount)


class Order(models.Model):
    class Status(models.TextChoices):
        PLACED = 'placed', 'Placed'
        CONFIRMED = 'confirmed', 'Confirmed'
        SHIPPED = 'shipped', 'Shipped'
        DELIVERED = 'delivered', 'Delivered'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    order_number = models.CharField(max_length=24, unique=True, blank=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PLACED)
    full_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    address_line = models.CharField(max_length=200)
    city = models.CharField(max_length=120)
    state = models.CharField(max_length=120)
    postal_code = models.CharField(max_length=20)
    notes = models.TextField(blank=True)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_fee = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    total = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.order_number or f'Order {self.pk}'

    def save(self, *args, **kwargs):
        if not self.order_number:
            date_prefix = timezone.now().strftime('WB%Y%m%d')
            daily_count = Order.objects.filter(order_number__startswith=date_prefix).count() + 1
            self.order_number = f'{date_prefix}{daily_count:04d}'
        super().save(*args, **kwargs)

    @property
    def subtotal_display(self):
        return format_rupees(self.subtotal)

    @property
    def shipping_fee_display(self):
        return format_rupees(self.shipping_fee)

    @property
    def total_display(self):
        return format_rupees(self.total)

    @property
    def items_count(self):
        return sum(item.quantity for item in self.items.all())


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, related_name='order_items', null=True, blank=True)
    product_slug = models.SlugField()
    product_name = models.CharField(max_length=200)
    product_details = models.CharField(max_length=200)
    selected_size = models.CharField(max_length=16, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    line_total = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f'{self.product_name} x {self.quantity}'

    @property
    def unit_price_display(self):
        return format_rupees(self.unit_price)

    @property
    def line_total_display(self):
        return format_rupees(self.line_total)
