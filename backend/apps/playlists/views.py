from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Playlist, PlaylistItem
from .serializers import PlaylistSerializer, PlaylistListSerializer, PlaylistItemSerializer


class IsPlaylistOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS and obj.is_public:
            return True
        return obj.user == request.user


class PlaylistListCreateView(generics.ListCreateAPIView):
    """List user's playlists or create a new one."""
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return PlaylistListSerializer
        return PlaylistSerializer

    def get_queryset(self):
        return Playlist.objects.filter(user=self.request.user)


class PlaylistDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get, update or delete a playlist."""
    queryset = Playlist.objects.all()
    serializer_class = PlaylistSerializer
    permission_classes = [IsPlaylistOwnerOrReadOnly]


class PlaylistPublicView(generics.ListAPIView):
    """List all public playlists."""
    serializer_class = PlaylistListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Playlist.objects.filter(is_public=True)


class PlaylistItemAddView(APIView):
    """Add an item to a playlist."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, playlist_id):
        try:
            playlist = Playlist.objects.get(pk=playlist_id, user=request.user)
        except Playlist.DoesNotExist:
            return Response({'error': 'Playlist no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = PlaylistItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Auto-set position if not provided
        if 'position' not in request.data:
            max_pos = playlist.items.order_by('-position').values_list('position', flat=True).first()
            serializer.validated_data['position'] = (max_pos or 0) + 1

        serializer.save(playlist=playlist)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class PlaylistItemRemoveView(APIView):
    """Remove an item from a playlist."""
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, playlist_id, item_id):
        try:
            playlist = Playlist.objects.get(pk=playlist_id, user=request.user)
        except Playlist.DoesNotExist:
            return Response({'error': 'Playlist no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            item = playlist.items.get(pk=item_id)
        except PlaylistItem.DoesNotExist:
            return Response({'error': 'Item no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
