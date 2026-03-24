from django.urls import path

from .views import ReviewListCreateView, ReviewDetailView, UserReviewsView

urlpatterns = [
    path('', ReviewListCreateView.as_view(), name='review-list-create'),
    path('mine/', UserReviewsView.as_view(), name='review-mine'),
    path('<int:pk>/', ReviewDetailView.as_view(), name='review-detail'),
]
