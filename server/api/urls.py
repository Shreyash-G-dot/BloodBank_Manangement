from django.urls import path, re_path
from rest_framework_simplejwt.views import TokenVerifyView
from . import views

urlpatterns = [
    path('health', views.health), path('health/', views.health),
    path('health/database/', views.database_health),
    path('public/overview', views.public_overview), path('public/overview/', views.public_overview),
    path('auth/login', views.admin_login), path('auth/login/', views.admin_login),
    path('auth/google/', views.google_login),
    path('auth/register/', views.customer_register),
    path('auth/password/', views.customer_password_login),
    path('auth/me', views.me), path('auth/me/', views.me),
    path('auth/logout', views.logout), path('auth/logout/', views.logout),
    path('auth/token/refresh/', views.refresh_token),
    path('auth/token/verify/', TokenVerifyView.as_view()),
    path('auth/csrf/', views.csrf_token),
    path('dashboard', views.dashboard), path('dashboard/', views.dashboard),
    re_path(r'^tables/(?P<name>[a-z_]+)$', views.table_rows),
    re_path(r'^tables/(?P<name>[a-z_]+)/(?P<pkid>[^/]+)$', views.table_row),
]
