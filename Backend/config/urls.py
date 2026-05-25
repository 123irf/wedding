from django.contrib import admin
from django.urls import include, path


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include(('accounts.urls', 'accounts'), namespace='accounts')),
    path('api/', include(('commerce.urls', 'commerce'), namespace='commerce')),
    path('api/', include('catalog.urls')),
]
