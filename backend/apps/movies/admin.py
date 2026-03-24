from django.contrib import admin
from .models import Genre, MovieCache


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ['tmdb_id', 'name']


@admin.register(MovieCache)
class MovieCacheAdmin(admin.ModelAdmin):
    list_display = ['title', 'media_type', 'tmdb_id', 'vote_average', 'cached_at']
    list_filter = ['media_type']
    search_fields = ['title']
