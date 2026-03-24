"""
Abstract interfaces for movie data providers.
Follows SOLID principles:
- Interface Segregation: Small, focused interfaces
- Dependency Inversion: Depend on abstractions, not concrete implementations
- Open/Closed: New providers can be added without modifying existing code
"""
from abc import ABC, abstractmethod
from typing import Optional


class MovieSearchProvider(ABC):
    """Interface for searching movies and TV series."""

    @abstractmethod
    def search(self, query: str, page: int = 1, media_type: str = 'movie') -> dict:
        """Search movies/series by title."""

    @abstractmethod
    def discover(self, genre_id: Optional[int] = None, year: Optional[int] = None,
                 sort_by: str = 'popularity.desc', page: int = 1,
                 media_type: str = 'movie') -> dict:
        """Discover movies/series by filters."""


class MovieDetailProvider(ABC):
    """Interface for getting movie/series details."""

    @abstractmethod
    def get_details(self, tmdb_id: int, media_type: str = 'movie') -> dict:
        """Get detailed info for a movie/series."""

    @abstractmethod
    def get_videos(self, tmdb_id: int, media_type: str = 'movie') -> list:
        """Get trailers and videos."""

    @abstractmethod
    def get_credits(self, tmdb_id: int, media_type: str = 'movie') -> dict:
        """Get cast and crew."""


class MovieRecommendationProvider(ABC):
    """Interface for getting recommendations."""

    @abstractmethod
    def get_similar(self, tmdb_id: int, media_type: str = 'movie', page: int = 1) -> dict:
        """Get similar movies/series."""

    @abstractmethod
    def get_recommendations(self, tmdb_id: int, media_type: str = 'movie', page: int = 1) -> dict:
        """Get recommended movies/series."""


class ExternalRatingProvider(ABC):
    """Interface for fetching external ratings (IMDb, Rotten Tomatoes)."""

    @abstractmethod
    def get_ratings(self, imdb_id: str) -> dict:
        """Get external ratings by IMDb ID."""


class GenreProvider(ABC):
    """Interface for genre data."""

    @abstractmethod
    def get_genres(self, media_type: str = 'movie') -> list:
        """Get list of available genres."""


class TrendingProvider(ABC):
    """Interface for trending content."""

    @abstractmethod
    def get_trending(self, media_type: str = 'movie', time_window: str = 'week') -> dict:
        """Get trending movies/series."""
