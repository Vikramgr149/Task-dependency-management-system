from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Task, TaskDependency
from .serializers import TaskSerializer
from .utils import detect_cycle, update_task_status

@api_view(['GET', 'POST'])
def tasks_list(req):
    if req.method == 'GET':
        tasks = Task.objects.all().prefetch_related('dependencies', 'dependents')
        return Response(TaskSerializer(tasks, many=True).data)
    
    serializer = TaskSerializer(data=req.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['GET', 'PATCH', 'DELETE'])
def task_detail(req, pk):
    try:
        task = Task.objects.get(id=pk)
    except Task.DoesNotExist:
        return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)
    
    if req.method == 'GET':
        return Response(TaskSerializer(task).data)
    
    elif req.method == 'PATCH':
        serializer = TaskSerializer(task, data=req.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        # If status changed to completed, update dependent tasks
        if 'status' in req.data and req.data['status'] == 'completed':
            for dep in TaskDependency.objects.filter(depends_on=task):
                update_task_status(dep.task)
        
        return Response(serializer.data)
    
    elif req.method == 'DELETE':
        task.delete()
        return Response({'message': 'Task deleted'}, status=status.HTTP_204_NO_CONTENT)

@api_view(['POST', 'DELETE'])
def manage_dependency(req, pk):
    try:
        task = Task.objects.get(id=pk)
    except Task.DoesNotExist:
        return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)
    
    if req.method == 'POST':
        depends_on_id = req.data.get('depends_on_id')
        
        if not depends_on_id:
            return Response({'error': 'depends_on_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        if int(pk) == int(depends_on_id):
            return Response({'error': 'Task cannot depend on itself'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if dependency already exists
        if TaskDependency.objects.filter(task_id=pk, depends_on_id=depends_on_id).exists():
            return Response({'error': 'Dependency already exists'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check for circular dependency
        cycle = detect_cycle(depends_on_id, pk)
        if cycle:
            return Response({
                'error': 'Circular dependency detected',
                'path': cycle
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Create dependency
        TaskDependency.objects.create(task_id=pk, depends_on_id=depends_on_id)
        update_task_status(task)
        
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED)
    
    elif req.method == 'DELETE':
        depends_on_id = req.data.get('depends_on_id')
        
        if not depends_on_id:
            return Response({'error': 'depends_on_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        dependency = TaskDependency.objects.filter(task_id=pk, depends_on_id=depends_on_id).first()
        if not dependency:
            return Response({'error': 'Dependency not found'}, status=status.HTTP_404_NOT_FOUND)
        
        dependency.delete()
        update_task_status(task)
        
        return Response(TaskSerializer(task).data)
