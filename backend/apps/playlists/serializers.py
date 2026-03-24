from rest_framework import serializers
from .models import Playlist, PlaylistItem


class PlaylistItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlaylistItem
        fields = ['id', 'tmdb_id', 'media_type', 'title', 'poster_path', 'position', 'added_at']
        read_only_fields = ['id', 'added_at']


class PlaylistSerializer(serializers.ModelSerializer):
    items = PlaylistItemSerializer(many=True, read_only=True)
    item_count = serializers.SerializerMethodField()
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Playlist
        fields = ['id', 'user', 'username', 'name', 'description', 'playlist_type',
                  'is_public', 'items', 'item_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_item_count(self, obj):
        return obj.items.count()

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class PlaylistListSerializer(serializers.ModelSerializer):
    """Lighter serializer for listing playlists without items."""
    item_count = serializers.SerializerMethodField()
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Playlist
        fields = ['id', 'user', 'username', 'name', 'description', 'playlist_type',
                  'is_public', 'item_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_item_count(self, obj):
        return obj.items.count()
