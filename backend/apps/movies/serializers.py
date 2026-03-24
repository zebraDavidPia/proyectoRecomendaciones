from rest_framework import serializers
from .models import Genre, MovieCache


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['tmdb_id', 'name']


class MovieCacheSerializer(serializers.ModelSerializer):
    class Meta:
        model = MovieCache
        fields = '__all__'
