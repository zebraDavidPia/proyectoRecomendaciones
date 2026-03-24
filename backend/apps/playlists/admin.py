from django.contrib import admin
from .models import Playlist, PlaylistItem


class PlaylistItemInline(admin.TabularInline):
    model = PlaylistItem
    extra = 0


@admin.register(Playlist)
class PlaylistAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'playlist_type', 'is_public', 'created_at']
    list_filter = ['playlist_type', 'is_public']
    search_fields = ['name', 'user__username']
    inlines = [PlaylistItemInline]
