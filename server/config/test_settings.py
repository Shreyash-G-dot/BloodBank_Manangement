from .settings import *
DATABASES={'default':{'ENGINE':'django.db.backends.sqlite3','NAME':':memory:'}}
CORS_ALLOWED_ORIGINS=['http://testserver']
PASSWORD_HASHERS=['django.contrib.auth.hashers.MD5PasswordHasher']
