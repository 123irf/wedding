from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('catalog', '0002_seed_collection_products'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='audience',
            field=models.CharField(
                choices=[('bride', 'Bride'), ('groom', 'Groom'), ('couple', 'Couple')],
                db_index=True,
                default='couple',
                max_length=16,
            ),
        ),
        migrations.AddField(
            model_name='product',
            name='category_name',
            field=models.CharField(default='Wedding Essentials', max_length=120),
        ),
        migrations.AddField(
            model_name='product',
            name='category_slug',
            field=models.SlugField(db_index=True, default='wedding-essentials'),
        ),
        migrations.AddField(
            model_name='product',
            name='event_name',
            field=models.CharField(default='Wedding Day', max_length=120),
        ),
        migrations.AddField(
            model_name='product',
            name='event_slug',
            field=models.SlugField(db_index=True, default='wedding'),
        ),
        migrations.AddField(
            model_name='product',
            name='is_customizable',
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name='product',
            name='listing_type',
            field=models.CharField(
                choices=[('product', 'Product'), ('service', 'Service')],
                db_index=True,
                default='product',
                max_length=16,
            ),
        ),
    ]
