from rest_framework import generics, permissions

from .models import Review
from .serializers import ReviewSerializer


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Only the owner can edit/delete their review."""
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user


class ReviewListCreateView(generics.ListCreateAPIView):
    """List reviews for a movie/series or create a new review."""
    serializer_class = ReviewSerializer
    pagination_class = None  # Reviews for a single movie are few; no pagination needed

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        queryset = Review.objects.all()
        tmdb_id = self.request.query_params.get('tmdb_id')
        media_type = self.request.query_params.get('type', 'movie')
        if tmdb_id:
            queryset = queryset.filter(tmdb_id=tmdb_id, media_type=media_type)
        return queryset


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update, or delete a review."""
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsOwnerOrReadOnly]


class UserReviewsView(generics.ListAPIView):
    """List all reviews by the authenticated user."""
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Review.objects.filter(user=self.request.user)
