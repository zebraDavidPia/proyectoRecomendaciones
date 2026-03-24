from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .services import (
    get_search_provider,
    get_detail_provider,
    get_recommendation_provider,
    get_genre_provider,
    get_trending_provider,
    get_rating_provider,
)


class MovieSearchView(APIView):
    """Search movies or TV series by title."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        query = request.query_params.get('q', '').strip()
        page = request.query_params.get('page', 1)
        media_type = request.query_params.get('type', 'movie')

        if not query:
            return Response({'error': 'El parámetro "q" es obligatorio.'}, status=status.HTTP_400_BAD_REQUEST)

        if media_type not in ('movie', 'tv'):
            return Response({'error': 'Tipo debe ser "movie" o "tv".'}, status=status.HTTP_400_BAD_REQUEST)

        provider = get_search_provider()
        data = provider.search(query, int(page), media_type)
        return Response(data)


class MovieDiscoverView(APIView):
    """Discover movies/series by genre, year and sorting."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        genre_id = request.query_params.get('genre')
        year = request.query_params.get('year')
        sort_by = request.query_params.get('sort_by', 'popularity.desc')
        page = request.query_params.get('page', 1)
        media_type = request.query_params.get('type', 'movie')

        if media_type not in ('movie', 'tv'):
            return Response({'error': 'Tipo debe ser "movie" o "tv".'}, status=status.HTTP_400_BAD_REQUEST)

        provider = get_search_provider()
        data = provider.discover(
            genre_id=int(genre_id) if genre_id else None,
            year=int(year) if year else None,
            sort_by=sort_by,
            page=int(page),
            media_type=media_type,
        )
        return Response(data)


class MovieDetailView(APIView):
    """Get detailed info for a specific movie or TV series."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, tmdb_id):
        media_type = request.query_params.get('type', 'movie')

        if media_type not in ('movie', 'tv'):
            return Response({'error': 'Tipo debe ser "movie" o "tv".'}, status=status.HTTP_400_BAD_REQUEST)

        detail_provider = get_detail_provider()
        data = detail_provider.get_details(tmdb_id, media_type)

        if not data:
            return Response({'error': 'No se encontró.'}, status=status.HTTP_404_NOT_FOUND)

        # Enrich with external ratings if we have an IMDb ID
        imdb_id = data.get('imdb_id') or data.get('external_ids', {}).get('imdb_id', '')
        if imdb_id:
            rating_provider = get_rating_provider()
            ratings = rating_provider.get_ratings(imdb_id)
            data['external_ratings'] = ratings

        return Response(data)


class MovieVideosView(APIView):
    """Get trailers and videos for a movie/series."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, tmdb_id):
        media_type = request.query_params.get('type', 'movie')
        provider = get_detail_provider()
        videos = provider.get_videos(tmdb_id, media_type)
        return Response({'results': videos})


class MovieSimilarView(APIView):
    """Get similar movies/series."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, tmdb_id):
        media_type = request.query_params.get('type', 'movie')
        page = request.query_params.get('page', 1)
        provider = get_recommendation_provider()
        data = provider.get_similar(tmdb_id, media_type, int(page))
        return Response(data)


class MovieRecommendationsView(APIView):
    """Get recommended movies/series based on a title."""
    permission_classes = [permissions.AllowAny]

    def get(self, request, tmdb_id):
        media_type = request.query_params.get('type', 'movie')
        page = request.query_params.get('page', 1)
        provider = get_recommendation_provider()
        data = provider.get_recommendations(tmdb_id, media_type, int(page))
        return Response(data)


class GenreListView(APIView):
    """Get available genres."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        media_type = request.query_params.get('type', 'movie')
        provider = get_genre_provider()
        genres = provider.get_genres(media_type)
        return Response({'genres': genres})


class TrendingView(APIView):
    """Get trending movies/series."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        media_type = request.query_params.get('type', 'movie')
        time_window = request.query_params.get('window', 'week')
        provider = get_trending_provider()
        data = provider.get_trending(media_type, time_window)
        return Response(data)
