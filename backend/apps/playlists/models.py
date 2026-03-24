from django.conf import settings
from django.db import models


class Playlist(models.Model):
    """User-created playlist of movies/series."""
    PLAYLIST_TYPE_CHOICES = [
        ('custom', 'Custom'),
        ('top10', 'Top 10'),
        ('watchlist', 'Watch Later'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='playlists'
    )
    name = models.CharField(max_length=200)
    description = models.TextField(max_length=500, blank=True, default='')
    playlist_type = models.CharField(
        max_length=10, choices=PLAYLIST_TYPE_CHOICES, default='custom'
    )
    is_public = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'playlists'
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.user.username} - {self.name}"


class PlaylistItem(models.Model):
    """Item within a playlist."""
    playlist = models.ForeignKey(
        Playlist,
        on_delete=models.CASCADE,
        related_name='items'
    )
    tmdb_id = models.IntegerField()
    media_type = models.CharField(max_length=5, default='movie')
    title = models.CharField(max_length=500)
    poster_path = models.CharField(max_length=300, blank=True, default='')
    position = models.IntegerField(default=0)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'playlist_items'
        unique_together = ['playlist', 'tmdb_id', 'media_type']
        ordering = ['position']

    def __str__(self):
        return f"{self.title} in {self.playlist.name}"
