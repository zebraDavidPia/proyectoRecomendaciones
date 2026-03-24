from django.contrib import admin
from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'rating', 'created_at']
    list_filter = ['rating', 'media_type']
    search_fields = ['title', 'user__username']
