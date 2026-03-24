from django.urls import path

from .views import (
    MovieSearchView,
    MovieDiscoverView,
    MovieDetailView,
    MovieVideosView,
    MovieSimilarView,
    MovieRecommendationsView,
    GenreListView,
    TrendingView,
)

urlpatterns = [
    path('search/', MovieSearchView.as_view(), name='movie-search'),
    path('discover/', MovieDiscoverView.as_view(), name='movie-discover'),
    path('genres/', GenreListView.as_view(), name='genre-list'),
    path('trending/', TrendingView.as_view(), name='movie-trending'),
    path('<int:tmdb_id>/', MovieDetailView.as_view(), name='movie-detail'),
    path('<int:tmdb_id>/videos/', MovieVideosView.as_view(), name='movie-videos'),
    path('<int:tmdb_id>/similar/', MovieSimilarView.as_view(), name='movie-similar'),
    path('<int:tmdb_id>/recommendations/', MovieRecommendationsView.as_view(), name='movie-recommendations'),
]
