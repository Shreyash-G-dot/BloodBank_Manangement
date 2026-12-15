from rest_framework import serializers

class GoogleCredentialSerializer(serializers.Serializer):
    credential=serializers.CharField(required=False,allow_blank=False,trim_whitespace=True,max_length=10000)
    id_token=serializers.CharField(required=False,allow_blank=False,trim_whitespace=True,max_length=10000)
    def validate(self, attrs):
        if not (attrs.get('credential') or attrs.get('id_token')):
            raise serializers.ValidationError({'credential':'A Google ID token is required.'})
        return attrs

class AdminLoginSerializer(serializers.Serializer):
    username=serializers.CharField(max_length=150,trim_whitespace=True)
    password=serializers.CharField(max_length=1024,trim_whitespace=False,write_only=True)

class PasswordLoginSerializer(serializers.Serializer):
    email=serializers.EmailField(max_length=254)
    password=serializers.CharField(max_length=1024,trim_whitespace=False,write_only=True)

class CustomerRegistrationSerializer(serializers.Serializer):
    name=serializers.CharField(max_length=255,trim_whitespace=True)
    email=serializers.EmailField(max_length=254)
    password=serializers.CharField(min_length=12,max_length=1024,trim_whitespace=False,write_only=True)
    def validate_password(self, value):
        from django.contrib.auth.password_validation import validate_password
        validate_password(value)
        return value

class TablePayloadSerializer(serializers.Serializer):
    def to_internal_value(self, data):
        if not isinstance(data,dict):
            raise serializers.ValidationError('Expected a JSON object.')
        return data
