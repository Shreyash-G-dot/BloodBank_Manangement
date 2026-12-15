from unittest.mock import patch
import time
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework_simplejwt.tokens import AccessToken
from google.auth.exceptions import InvalidValue
from .views import AdminAuthThrottle, CustomerAuthThrottle, GoogleAuthThrottle, RefreshAuthThrottle
from .models import User

VALID={'iss':'https://accounts.google.com','aud':'test-client','sub':'google-sub-123','email':'member@example.com','email_verified':True,'iat':int(time.time()),'name':'Test Member','given_name':'Test','family_name':'Member','picture':'https://example.com/p.png','locale':'en'}

class ThrottledAuthTests(APITestCase):
    def setUp(self):
        super().setUp()
        cache.clear()

    def test_auth_endpoint_throttles_use_independent_buckets(self):
        scopes = {
            AdminAuthThrottle.scope,
            CustomerAuthThrottle.scope,
            GoogleAuthThrottle.scope,
            RefreshAuthThrottle.scope,
        }
        self.assertEqual(len(scopes), 4)

@override_settings(CORS_ALLOWED_ORIGINS=['http://testserver'])
class GoogleLoginTests(ThrottledAuthTests):
    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', return_value=VALID)
    def test_new_user_created_and_tokens_issued(self, verify):
        response=self.client.post('/api/auth/google/',{'credential':'signed-id-token'},format='json')
        self.assertEqual(response.status_code,status.HTTP_200_OK)
        self.assertTrue(response.data['access'])
        self.assertNotIn('refresh',response.data)
        self.assertTrue(response.cookies['app_refresh']['httponly'])
        user=User.objects.get(google_sub='google-sub-123')
        self.assertEqual(user.email,'member@example.com')
        self.assertTrue(user.email_verified)
        self.assertEqual(user.role,'customer')
        verify.assert_called_once()

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', return_value=VALID)
    def test_existing_google_account_reuses_user(self, _verify):
        user=User.objects.create_user(username='existing',email=VALID['email'],google_sub=VALID['sub'])
        response=self.client.post('/api/auth/google/',{'credential':'token'},format='json')
        self.assertEqual(response.status_code,200)
        self.assertEqual(User.objects.filter(google_sub=VALID['sub']).count(),1)
        self.assertEqual(response.data['user']['id'],user.pk)

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', return_value={**VALID,'email_verified':False})
    def test_unverified_email_rejected(self, _verify):
        response=self.client.post('/api/auth/google/',{'credential':'token'},format='json')
        self.assertEqual(response.status_code,401)
        self.assertFalse(User.objects.exists())

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', return_value={**VALID,'aud':'another-client'})
    def test_wrong_audience_rejected(self, _verify):
        response=self.client.post('/api/auth/google/',{'credential':'token'},format='json')
        self.assertEqual(response.status_code,401)

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', side_effect=ValueError('bad token'))
    def test_invalid_google_token_rejected(self, _verify):
        response=self.client.post('/api/auth/google/',{'credential':'invalid'},format='json')
        self.assertEqual(response.status_code,401)

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', side_effect=InvalidValue('Token expired, 10 < 20'))
    def test_expired_google_token_rejected(self, _verify):
        response=self.client.post('/api/auth/google/',{'credential':'expired'},format='json')
        self.assertEqual(response.status_code,401)
        self.assertIn('expired before verification', response.data['error'])

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', side_effect=InvalidValue('Token has wrong audience wrong-client, expected one of test-client'))
    def test_wrong_google_client_id_has_actionable_error(self, _verify):
        response=self.client.post('/api/auth/google/',{'credential':'token'},format='json')
        self.assertEqual(response.status_code,401)
        self.assertIn('client ID mismatch', response.data['error'])

    def test_missing_google_credential_rejected(self):
        response=self.client.post('/api/auth/google/',{},format='json')
        self.assertEqual(response.status_code,400)

    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', return_value=VALID)
    def test_existing_email_is_not_automatically_linked(self, _verify):
        User.objects.create_user(username='password-account',email=VALID['email'])
        response=self.client.post('/api/auth/google/',{'credential':'token'},format='json')
        self.assertEqual(response.status_code,409)
        self.assertEqual(User.objects.count(),1)

class PasswordCustomerAuthTests(ThrottledAuthTests):
    payload={'name':'Asha Donor','email':'asha.donor@example.com','password':'Purple-River-89!Sun'}

    def test_customer_can_register_with_hashed_password_and_get_jwts(self):
        response=self.client.post('/api/auth/register/',self.payload,format='json')
        self.assertEqual(response.status_code,201)
        self.assertTrue(response.data['access'])
        self.assertNotIn('refresh',response.data)
        user=User.objects.get(email=self.payload['email'])
        self.assertTrue(user.check_password(self.payload['password']))
        self.assertFalse(user.email_verified)
        self.assertTrue(response.cookies['app_refresh']['httponly'])

    def test_password_login_authenticates_registered_customer(self):
        user=User.objects.create_user(username='donor-account',email=self.payload['email'],password=self.payload['password'],role='customer')
        response=self.client.post('/api/auth/password/',{'email':self.payload['email'],'password':self.payload['password']},format='json')
        self.assertEqual(response.status_code,200)
        self.assertEqual(response.data['user']['id'],user.pk)

    def test_password_login_rejects_invalid_credentials(self):
        self.client.post('/api/auth/register/',self.payload,format='json')
        response=self.client.post('/api/auth/password/',{'email':self.payload['email'],'password':'incorrect'},format='json')
        self.assertEqual(response.status_code,401)
        self.assertEqual(response.data['error'],'Invalid email or password.')

    def test_registration_rejects_short_password_and_duplicate_email(self):
        weak={**self.payload,'password':'short'}
        self.assertEqual(self.client.post('/api/auth/register/',weak,format='json').status_code,400)
        User.objects.create_user(username='existing',email=self.payload['email'],password=self.payload['password'])
        self.assertEqual(self.client.post('/api/auth/register/',self.payload,format='json').status_code,409)

class JwtTests(ThrottledAuthTests):
    def test_private_me_requires_authentication(self):
        self.assertEqual(self.client.get('/api/auth/me/').status_code,401)

    def test_expired_access_token_rejected(self):
        user=User.objects.create_user(username='member',email='member@example.com')
        token=AccessToken.for_user(user); token['exp']=1
        self.client.credentials(HTTP_AUTHORIZATION='Bearer '+str(token))
        self.assertEqual(self.client.get('/api/auth/me/').status_code,401)

    def test_customer_token_cannot_access_admin_tables(self):
        user=User.objects.create_user(username='member',email='member@example.com',role='customer')
        self.client.credentials(HTTP_AUTHORIZATION='Bearer '+str(AccessToken.for_user(user)))
        self.assertEqual(self.client.get('/api/tables/donor').status_code,403)

    @override_settings(CORS_ALLOWED_ORIGINS=['http://testserver'])
    @patch.dict('os.environ', {'GOOGLE_CLIENT_ID':'test-client'})
    @patch('api.views.id_token.verify_oauth2_token', return_value=VALID)
    def test_refresh_rotation_and_logout_invalidation(self, _verify):
        response=self.client.post('/api/auth/google/',{'credential':'token'},format='json')
        self.assertEqual(response.status_code,200)
        self.client.cookies['csrftoken']=response.cookies['csrftoken'].value
        self.client.cookies['app_refresh']=response.cookies['app_refresh'].value
        self.client.credentials(HTTP_ORIGIN='http://testserver',HTTP_X_CSRFTOKEN=self.client.cookies['csrftoken'].value)
        refreshed=self.client.post('/api/auth/token/refresh/',{},format='json')
        self.assertEqual(refreshed.status_code,200)
        access=refreshed.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}',HTTP_ORIGIN='http://testserver',HTTP_X_CSRFTOKEN=self.client.cookies['csrftoken'].value)
        logged_out=self.client.post('/api/auth/logout/',{},format='json')
        self.assertEqual(logged_out.status_code,200)
        self.assertEqual(self.client.post('/api/auth/token/refresh/',{},format='json').status_code,401)
