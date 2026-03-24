"""
Concrete TMDB implementation of movie data providers.
Single Responsibility: Only handles TMDB API communication.
"""
import logging
from typing import Optional

import requests
from django.conf import settings
from django.core.cache import cache

from .providers import (
    MovieSearchProvider,
    MovieDetailProvider,
    MovieRecommendationProvider,
    GenreProvider,
    TrendingProvider,
)

logger = logging.getLogger(__name__)

CACHE_TTL_SEARCH = 1800       # 30 min
CACHE_TTL_DETAIL = 3600       # 1 hour
CACHE_TTL_GENRES = 86400      # 24 hours
CACHE_TTL_TRENDING = 3600     # 1 hour


class TMDBClient:
    """Low-level HTTP client for TMDB API. Handles auth and error handling."""

    def __init__(self):
        self.base_url = settings.TMDB_BASE_URL
        self.api_key = settings.TMDB_API_KEY

    def get(self, endpoint: str, params: Optional[dict] = None) -> dict:
        params = params or {}
        params['api_key'] = self.api_key
        params.setdefault('language', 'es-ES')

        url = f"{self.base_url}{endpoint}"
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            logger.error(f"TMDB API error: {e}")
            return {}


class TMDBSearchProvider(MovieSearchProvider):
    """TMDB implementation of movie search."""

    def __init__(self, client: TMDBClient):
        self._client = client

    def search(self, query: str, page: int = 1, media_type: str = 'movie') -> dict:
        cache_key = f"tmdb_search:{media_type}:{query}:{page}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        endpoint = f"/search/{media_type}"
        data = self._client.get(endpoint, {'query': query, 'page': page})
        if data:
            cache.set(cache_key, data, CACHE_TTL_SEARCH)
        return data

    def discover(self, genre_id: Optional[int] = None, year: Optional[int] = None,
                 sort_by: str = 'popularity.desc', page: int = 1,
                 media_type: str = 'movie') -> dict:
        cache_key = f"tmdb_discover:{media_type}:{genre_id}:{year}:{sort_by}:{page}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        params = {'sort_by': sort_by, 'page': page}
        if genre_id:
            params['with_genres'] = genre_id
        if year:
            year_param = 'primary_release_year' if media_type == 'movie' else 'first_air_date_year'
            params[year_param] = year

        data = self._client.get(f"/discover/{media_type}", params)
        if data:
            cache.set(cache_key, data, CACHE_TTL_SEARCH)
        return data


class TMDBDetailProvider(MovieDetailProvider):
    """TMDB implementation of movie details."""

    def __init__(self, client: TMDBClient):
        self._client = client

    def get_details(self, tmdb_id: int, media_type: str = 'movie') -> dict:
        cache_key = f"tmdb_detail:{media_type}:{tmdb_id}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        data = self._client.get(
            f"/{media_type}/{tmdb_id}",
            {'append_to_response': 'videos,credits,external_ids'}
        )
        if data:
            cache.set(cache_key, data, CACHE_TTL_DETAIL)
        return data

    def get_videos(self, tmdb_id: int, media_type: str = 'movie') -> list:
        data = self._client.get(f"/{media_type}/{tmdb_id}/videos")
        return data.get('results', [])

    def get_credits(self, tmdb_id: int, media_type: str = 'movie') -> dict:
        return self._client.get(f"/{media_type}/{tmdb_id}/credits")


class TMDBRecommendationProvider(MovieRecommendationProvider):
    """TMDB implementation of recommendations."""

    def __init__(self, client: TMDBClient):
        self._client = client

    def get_similar(self, tmdb_id: int, media_type: str = 'movie', page: int = 1) -> dict:
        cache_key = f"tmdb_similar:{media_type}:{tmdb_id}:{page}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        data = self._client.get(f"/{media_type}/{tmdb_id}/similar", {'page': page})
        if data:
            cache.set(cache_key, data, CACHE_TTL_SEARCH)
        return data

    def get_recommendations(self, tmdb_id: int, media_type: str = 'movie', page: int = 1) -> dict:
        cache_key = f"tmdb_recommendations:{media_type}:{tmdb_id}:{page}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        data = self._client.get(f"/{media_type}/{tmdb_id}/recommendations", {'page': page})
        if data:
            cache.set(cache_key, data, CACHE_TTL_SEARCH)
        return data


class TMDBGenreProvider(GenreProvider):
    """TMDB implementation of genre listing."""

    def __init__(self, client: TMDBClient):
        self._client = client

    def get_genres(self, media_type: str = 'movie') -> list:
        cache_key = f"tmdb_genres:{media_type}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        data = self._client.get(f"/genre/{media_type}/list")
        genres = data.get('genres', [])
        if genres:
            cache.set(cache_key, genres, CACHE_TTL_GENRES)
        return genres


class TMDBTrendingProvider(TrendingProvider):
    """TMDB implementation of trending content."""

    def __init__(self, client: TMDBClient):
        self._client = client

    def get_trending(self, media_type: str = 'movie', time_window: str = 'week') -> dict:
        cache_key = f"tmdb_trending:{media_type}:{time_window}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        data = self._client.get(f"/trending/{media_type}/{time_window}")
        if data:
            cache.set(cache_key, data, CACHE_TTL_TRENDING)
        return data
