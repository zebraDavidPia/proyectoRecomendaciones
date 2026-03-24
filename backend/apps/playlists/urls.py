from django.urls import path

from .views import (
    PlaylistListCreateView,
    PlaylistDetailView,
    PlaylistPublicView,
    PlaylistItemAddView,
    PlaylistItemRemoveView,
)

urlpatterns = [
    path('', PlaylistListCreateView.as_view(), name='playlist-list-create'),
    path('public/', PlaylistPublicView.as_view(), name='playlist-public'),
    path('<int:pk>/', PlaylistDetailView.as_view(), name='playlist-detail'),
    path('<int:playlist_id>/items/', PlaylistItemAddView.as_view(), name='playlist-item-add'),
    path('<int:playlist_id>/items/<int:item_id>/', PlaylistItemRemoveView.as_view(), name='playlist-item-remove'),
]
