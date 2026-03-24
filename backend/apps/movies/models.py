from django.db import models


class Genre(models.Model):
    """Cached genre from TMDB."""
    tmdb_id = models.IntegerField(unique=True)
    name = models.CharField(max_length=100)

    class Meta:
        db_table = 'genres'
        ordering = ['name']

    def __str__(self):
        return self.name


class MovieCache(models.Model):
    """Local cache of movie/series data from TMDB to avoid repeated API calls."""
    MEDIA_TYPE_CHOICES = [
        ('movie', 'Movie'),
        ('tv', 'TV Series'),
    ]

    tmdb_id = models.IntegerField()
    media_type = models.CharField(max_length=5, choices=MEDIA_TYPE_CHOICES, default='movie')
    title = models.CharField(max_length=500)
    overview = models.TextField(blank=True, default='')
    poster_path = models.CharField(max_length=300, blank=True, default='')
    backdrop_path = models.CharField(max_length=300, blank=True, default='')
    release_date = models.CharField(max_length=20, blank=True, default='')
    vote_average = models.FloatField(default=0)
    vote_count = models.IntegerField(default=0)
    genres = models.JSONField(default=list)
    imdb_id = models.CharField(max_length=20, blank=True, default='')
    imdb_rating = models.CharField(max_length=10, blank=True, default='')
    rotten_tomatoes_rating = models.CharField(max_length=10, blank=True, default='')
    trailer_key = models.CharField(max_length=50, blank=True, default='')
    cached_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'movie_cache'
        unique_together = ['tmdb_id', 'media_type']
        ordering = ['-vote_average']

    def __str__(self):
        return f"{self.title} ({self.media_type})"
