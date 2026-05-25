from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ('catalog', '0004_backfill_marketplace_catalog_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='image_url',
            field=models.URLField(blank=True),
        ),
    ]
