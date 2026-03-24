"""
Service container / factory for movie providers.
Dependency Inversion: Views depend on this factory, not on concrete classes.
"""
from .tmdb_providers import (
    TMDBClient,
    TMDBSearchProvider,
    TMDBDetailProvider,
    TMDBRecommendationProvider,
    TMDBGenreProvider,
    TMDBTrendingProvider,
)
from .omdb_provider import OMDBRatingProvider


def get_tmdb_client() -> TMDBClient:
    return TMDBClient()


def get_search_provider() -> TMDBSearchProvider:
    return TMDBSearchProvider(get_tmdb_client())


def get_detail_provider() -> TMDBDetailProvider:
    return TMDBDetailProvider(get_tmdb_client())


def get_recommendation_provider() -> TMDBRecommendationProvider:
    return TMDBRecommendationProvider(get_tmdb_client())


def get_genre_provider() -> TMDBGenreProvider:
    return TMDBGenreProvider(get_tmdb_client())


def get_trending_provider() -> TMDBTrendingProvider:
    return TMDBTrendingProvider(get_tmdb_client())


def get_rating_provider() -> OMDBRatingProvider:
    return OMDBRatingProvider()
