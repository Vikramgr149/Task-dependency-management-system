from .models import TaskDependency,Task
def detect_cycle(start,target):
    visited=set()
    path=[]
    def dfs(node):
        visited.add(node)
        path.append(node)
        for d in TaskDependency.objects.filter(task_id=node):
            nxt=d.depends_on_id
            if nxt==target: return path+[target]
            if nxt not in visited:
                r=dfs(nxt)
                if r: return r
        path.pop()
    return dfs(start)

def update_task_status(task):
    deps=TaskDependency.objects.filter(task=task)
    if not deps: return
    st=[d.depends_on.status for d in deps]
    if 'blocked' in st: task.status='blocked'
    elif all(s=='completed' for s in st): task.status='in_progress'
    else: task.status='pending'
    task.save()
