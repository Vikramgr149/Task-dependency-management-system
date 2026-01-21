from rest_framework import serializers
from .models import Task, TaskDependency

class TaskDependencySerializer(serializers.ModelSerializer):
    depends_on_title = serializers.CharField(source='depends_on.title', read_only=True)
    depends_on_status = serializers.CharField(source='depends_on.status', read_only=True)
    
    class Meta:
        model = TaskDependency
        fields = ['id', 'depends_on', 'depends_on_title', 'depends_on_status', 'created_at']

class TaskSerializer(serializers.ModelSerializer):
    dependencies_list = TaskDependencySerializer(source='dependencies', many=True, read_only=True)
    blocking_tasks = serializers.SerializerMethodField()
    
    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'status', 'created_at', 'updated_at', 
                  'dependencies_list', 'blocking_tasks']
    
    def get_blocking_tasks(self, obj):
        # Get tasks that depend on this task
        dependents = TaskDependency.objects.filter(depends_on=obj).select_related('task')
        return [{'id': d.task.id, 'title': d.task.title} for d in dependents]
