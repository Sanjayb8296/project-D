from django.db import models
from django.contrib.auth.models import User


class Swipe(models.Model):
    DIRECTION_CHOICES = [
        ('like', 'Like'),
        ('dislike', 'Dislike'),
        ('superlike', 'Super Like'),
    ]

    swiper = models.ForeignKey(User, on_delete=models.CASCADE, related_name='swipes_made')
    swiped = models.ForeignKey(User, on_delete=models.CASCADE, related_name='swipes_received')
    direction = models.CharField(max_length=10, choices=DIRECTION_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('swiper', 'swiped')

    def __str__(self):
        return f"{self.swiper.username} -> {self.swiped.username} ({self.direction})"


class Match(models.Model):
    user1 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='matches_as_user1')
    user2 = models.ForeignKey(User, on_delete=models.CASCADE, related_name='matches_as_user2')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user1', 'user2')

    def __str__(self):
        return f"Match: {self.user1.username} & {self.user2.username}"


class Report(models.Model):
    REASON_CHOICES = [
        ('fake', 'Fake Profile'),
        ('inappropriate', 'Inappropriate Content'),
        ('harassment', 'Harassment'),
        ('spam', 'Spam'),
        ('other', 'Other'),
    ]

    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_made')
    reported_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_received')
    reason = models.CharField(max_length=20, choices=REASON_CHOICES)
    description = models.TextField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('reporter', 'reported_user')

    def __str__(self):
        return f"{self.reporter.username} reported {self.reported_user.username}: {self.reason}"
