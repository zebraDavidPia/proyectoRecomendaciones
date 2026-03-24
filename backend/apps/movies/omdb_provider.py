"""
Concrete OMDB implementation for external ratings.
Single Responsibility: Only handles OMDB API communication for ratings.
"""
import logging

import requests
from django.conf import settings
from django.core.cache import cache

from .providers import ExternalRatingProvider

logger = logging.getLogger(__name__)

CACHE_TTL_RATINGS = 86400  # 24 hours


class OMDBRatingProvider(ExternalRatingProvider):
    """OMDB implementation to get IMDb and Rotten Tomatoes ratings."""

    def __init__(self):
        self.base_url = settings.OMDB_BASE_URL
        self.api_key = settings.OMDB_API_KEY

    def get_ratings(self, imdb_id: str) -> dict:
        if not imdb_id or not self.api_key:
            return {}

        cache_key = f"omdb_ratings:{imdb_id}"
        cached = cache.get(cache_key)
        if cached:
            return cached

        try:
            response = requests.get(
                self.base_url,
                params={'apikey': self.api_key, 'i': imdb_id},
                timeout=10,
            )
            response.raise_for_status()
            data = response.json()

            if data.get('Response') != 'True':
                return {}

            ratings = {
                'imdb_rating': data.get('imdbRating', 'N/A'),
                'imdb_votes': data.get('imdbVotes', 'N/A'),
                'rotten_tomatoes': 'N/A',
                'metascore': data.get('Metascore', 'N/A'),
            }

            for r in data.get('Ratings', []):
                if r['Source'] == 'Rotten Tomatoes':
                    ratings['rotten_tomatoes'] = r['Value']

            cache.set(cache_key, ratings, CACHE_TTL_RATINGS)
            return ratings

        except requests.exceptions.RequestException as e:
            logger.error(f"OMDB API error: {e}")
            return {}
