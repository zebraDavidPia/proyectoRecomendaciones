from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'created_at']
    fieldsets = UserAdmin.fieldsets + (
        ('Extra', {'fields': ('avatar', 'bio', 'favorite_genres')}),
    )
