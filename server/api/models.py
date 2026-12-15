from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    email = models.EmailField(unique=True)
    email_verified = models.BooleanField(default=False)
    google_sub = models.CharField(max_length=255, unique=True, null=True, blank=True)
    display_name = models.CharField(max_length=255, blank=True)
    picture_url = models.URLField(max_length=2048, blank=True)
    locale = models.CharField(max_length=32, blank=True)
    role = models.CharField(max_length=16, default='customer')
    REQUIRED_FIELDS = ['email']
    class Meta:
        db_table = 'app_user'

class ExistingTable(models.Model):
    class Meta:
        abstract = True
        managed = False

class Donor(ExistingTable):
    donor_id=models.IntegerField(primary_key=True); name=models.CharField(max_length=100); age=models.IntegerField(null=True); blood_group=models.CharField(max_length=10); phone=models.CharField(max_length=15,null=True); city=models.CharField(max_length=50,null=True); email=models.CharField(max_length=100,null=True)
    class Meta(ExistingTable.Meta): db_table='donor'
class Hospital(ExistingTable):
    hospital_id=models.IntegerField(primary_key=True); Address=models.TextField(null=True); city=models.CharField(max_length=30,null=True); phone=models.CharField(max_length=10,null=True); register_number=models.IntegerField(null=True); contact_persson=models.CharField(max_length=20,null=True)
    class Meta(ExistingTable.Meta): db_table='hospital'
class Recipient(ExistingTable):
    recipient_id=models.IntegerField(primary_key=True); hospital=models.ForeignKey('Hospital',db_column='hospital_id',on_delete=models.DO_NOTHING,null=True); name=models.CharField(max_length=100); age=models.IntegerField(null=True); blood_group=models.CharField(max_length=10); phone=models.CharField(max_length=15,null=True); city=models.CharField(max_length=50,null=True); gender=models.CharField(max_length=20)
    class Meta(ExistingTable.Meta): db_table='recipient'
class BloodBank(ExistingTable):
    bank_id=models.AutoField(primary_key=True); bank_name=models.CharField(max_length=100); address=models.CharField(max_length=200,null=True); city=models.CharField(max_length=50,null=True); state=models.CharField(max_length=50,null=True); phone=models.CharField(max_length=15,null=True); email=models.CharField(max_length=100,null=True)
    class Meta(ExistingTable.Meta): db_table='blood_bank'
class BloodStock(ExistingTable):
    stock_id=models.AutoField(primary_key=True); bank=models.ForeignKey('BloodBank',db_column='bank_id',on_delete=models.DO_NOTHING,null=True); blood_group=models.CharField(max_length=5); component_type=models.CharField(max_length=50,null=True); units_available=models.IntegerField(null=True); collection_date=models.DateField(null=True); expiry_date=models.DateField(null=True)
    class Meta(ExistingTable.Meta): db_table='blood_stock'
class BloodDonation(ExistingTable):
    donation_id=models.AutoField(primary_key=True); donor=models.ForeignKey('Donor',db_column='donor_id',on_delete=models.DO_NOTHING,null=True); bank=models.ForeignKey('BloodBank',db_column='bank_id',on_delete=models.DO_NOTHING,null=True); donation_date=models.DateField(); blood_group=models.CharField(max_length=3); quantity=models.IntegerField(null=True); hemoglobin_level=models.IntegerField(); donation_status=models.CharField(max_length=16,null=True)
    class Meta(ExistingTable.Meta): db_table='blood_donation'
class BloodRequest(ExistingTable):
    request_id=models.AutoField(primary_key=True); recipient=models.ForeignKey('Recipient',db_column='recipient_id',on_delete=models.DO_NOTHING,null=True); hospital=models.ForeignKey('Hospital',db_column='hospital_id',on_delete=models.DO_NOTHING,null=True); blood_group=models.CharField(max_length=3,null=True); request_date=models.DateField(); priority=models.CharField(max_length=8,null=True); request_status=models.CharField(max_length=16,null=True)
    class Meta(ExistingTable.Meta): db_table='blood_request'
class BloodTransaction(ExistingTable):
    transaction_id=models.AutoField(primary_key=True); request=models.ForeignKey('BloodRequest',db_column='request_id',on_delete=models.DO_NOTHING,null=True); stock=models.ForeignKey('BloodStock',db_column='stock_id',on_delete=models.DO_NOTHING,null=True); transaction_date=models.DateField(); units_issued=models.IntegerField(); transaction_type=models.CharField(max_length=16,null=True); status=models.CharField(max_length=16,null=True)
    class Meta(ExistingTable.Meta): db_table='blood_transaction'
class Doctor(ExistingTable):
    doctor_id=models.AutoField(primary_key=True); doctor_name=models.CharField(max_length=100); specilization=models.CharField(max_length=100); hospital=models.ForeignKey('Hospital',db_column='hospital_id',on_delete=models.DO_NOTHING,null=True); phone=models.CharField(max_length=10); email=models.CharField(max_length=100); experience=models.IntegerField(); licence_number=models.CharField(max_length=50)
    class Meta(ExistingTable.Meta): db_table='doctor'
class Staff(ExistingTable):
    staff_id=models.AutoField(primary_key=True); staff_name=models.CharField(max_length=100); gender=models.CharField(max_length=10); phone=models.CharField(max_length=10); email=models.CharField(max_length=100); address=models.CharField(max_length=255); role=models.CharField(max_length=50); salary=models.DecimalField(max_digits=10,decimal_places=2)
    class Meta(ExistingTable.Meta): db_table='staff'
class BloodTest(ExistingTable):
    test_id=models.AutoField(primary_key=True); donation=models.ForeignKey('BloodDonation',db_column='donation_id',on_delete=models.DO_NOTHING,null=True); donor=models.ForeignKey('Donor',db_column='donor_id',on_delete=models.DO_NOTHING,null=True); blood_group=models.CharField(max_length=5); HIV_result=models.CharField(max_length=20); Hepatitis_result=models.CharField(max_length=20); malaria_result=models.CharField(max_length=20); test_date=models.DateField()
    class Meta(ExistingTable.Meta): db_table='blood_test'
class Appointment(ExistingTable):
    appointment_id=models.AutoField(primary_key=True); donor=models.ForeignKey('Donor',db_column='donor_id',on_delete=models.DO_NOTHING,null=True); bank=models.ForeignKey('BloodBank',db_column='bank_id',on_delete=models.DO_NOTHING,null=True); appointment_date=models.DateField(); appointment_time=models.TimeField(); purpose=models.CharField(max_length=100); appointment_status=models.CharField(max_length=20); remarks=models.TextField(null=True)
    class Meta(ExistingTable.Meta): db_table='appointment'
