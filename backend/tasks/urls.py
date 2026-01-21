from django.urls import path
from .views import tasks_list, task_detail, manage_dependency

urlpatterns = [
    path('tasks/', tasks_list, name='tasks_list'),
    path('tasks/<int:pk>/', task_detail, name='task_detail'),
    path('tasks/<int:pk>/dependencies/', manage_dependency, name='manage_dependency'),
]
