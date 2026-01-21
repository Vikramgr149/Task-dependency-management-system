import React, { useState } from 'react';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-300',
  completed: 'bg-green-100 text-green-800 border-green-300',
  blocked: 'bg-red-100 text-red-800 border-red-300'
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  blocked: 'Blocked'
};

function TaskItem({ task, allTasks, onUpdateTask, onDeleteTask, onAddDependency, onRemoveDependency }) {
  const [showDependencies, setShowDependencies] = useState(false);
  const [showAddDependency, setShowAddDependency] = useState(false);
  const [selectedDependency, setSelectedDependency] = useState('');
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const availableDependencies = allTasks.filter(t => 
    t.id !== task.id && 
    !task.dependencies_list.some(d => d.depends_on === t.id)
  );

  const handleStatusChange = async (newStatus) => {
    const result = await onUpdateTask(task.id, { status: newStatus });
    if (!result.success) {
      setError('Failed to update status');
    }
  };

  const handleAddDependency = async () => {
    if (!selectedDependency) return;
    
    setError(null);
    const result = await onAddDependency(task.id, parseInt(selectedDependency));
    
    if (result.success) {
      setShowAddDependency(false);
      setSelectedDependency('');
    } else {
      if (result.path) {
        const taskNames = result.path.map(id => {
          const t = allTasks.find(task => task.id === id);
          return t ? t.title : id;
        });
        setError(`${result.error}: ${taskNames.join(' → ')}`);
      } else {
        setError(result.error);
      }
    }
  };

  const handleRemoveDependency = async (dependsOnId) => {
    const result = await onRemoveDependency(task.id, dependsOnId);
    if (!result.success) {
      setError('Failed to remove dependency');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
      return;
    }
    
    const result = await onDeleteTask(task.id);
    if (!result.success) {
      setError('Failed to delete task');
    }
  };

  return (
    <div className={`border-2 rounded-lg p-4 mb-4 ${STATUS_COLORS[task.status]}`}>
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="text-lg font-semibold">{task.title}</h3>
          <p className="text-sm mt-1 opacity-80">{task.description}</p>
        </div>
        <div className="ml-4">
          <select
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="px-3 py-1 rounded border bg-white text-sm font-medium"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-2 text-sm text-red-700 bg-red-50 px-2 py-1 rounded">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-3">
        <button
          onClick={() => setShowDependencies(!showDependencies)}
          className="text-xs px-3 py-1 bg-white bg-opacity-50 rounded hover:bg-opacity-100 transition"
        >
          Dependencies ({task.dependencies_list.length})
        </button>
        
        <button
          onClick={() => setShowAddDependency(!showAddDependency)}
          className="text-xs px-3 py-1 bg-white bg-opacity-50 rounded hover:bg-opacity-100 transition"
        >
          + Add Dependency
        </button>

        {task.blocking_tasks.length > 0 && (
          <span className="text-xs px-3 py-1 bg-white bg-opacity-50 rounded">
            Blocking {task.blocking_tasks.length} task(s)
          </span>
        )}

        <button
          onClick={handleDelete}
          className={`text-xs px-3 py-1 rounded transition ml-auto ${
            confirmDelete 
              ? 'bg-red-600 text-white' 
              : 'bg-white bg-opacity-50 hover:bg-opacity-100'
          }`}
        >
          {confirmDelete ? 'Click again to confirm' : 'Delete'}
        </button>
      </div>

      {showDependencies && task.dependencies_list.length > 0 && (
        <div className="mt-3 pt-3 border-t border-opacity-30">
          <p className="text-sm font-semibold mb-2">Depends on:</p>
          <div className="space-y-1">
            {task.dependencies_list.map(dep => (
              <div key={dep.id} className="flex justify-between items-center text-sm bg-white bg-opacity-30 px-2 py-1 rounded">
                <span>
                  {dep.depends_on_title} 
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded ${STATUS_COLORS[dep.depends_on_status]}`}>
                    {STATUS_LABELS[dep.depends_on_status]}
                  </span>
                </span>
                <button
                  onClick={() => handleRemoveDependency(dep.depends_on)}
                  className="text-xs text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showDependencies && task.blocking_tasks.length > 0 && (
        <div className="mt-3 pt-3 border-t border-opacity-30">
          <p className="text-sm font-semibold mb-2">Blocking:</p>
          <div className="space-y-1">
            {task.blocking_tasks.map(blockedTask => (
              <div key={blockedTask.id} className="text-sm bg-white bg-opacity-30 px-2 py-1 rounded">
                {blockedTask.title}
              </div>
            ))}
          </div>
        </div>
      )}

      {showAddDependency && (
        <div className="mt-3 pt-3 border-t border-opacity-30">
          <p className="text-sm font-semibold mb-2">Add Dependency:</p>
          <div className="flex gap-2">
            <select
              value={selectedDependency}
              onChange={(e) => setSelectedDependency(e.target.value)}
              className="flex-1 px-2 py-1 text-sm border rounded"
            >
              <option value="">Select a task...</option>
              {availableDependencies.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title} ({STATUS_LABELS[t.status]})
                </option>
              ))}
            </select>
            <button
              onClick={handleAddDependency}
              disabled={!selectedDependency}
              className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TaskList({ tasks, onUpdateTask, onDeleteTask, onAddDependency, onRemoveDependency }) {
  const [filter, setFilter] = useState('all');

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filter);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-900">Tasks ({filteredTasks.length})</h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-1 border rounded text-sm"
        >
          <option value="all">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No tasks found. Create a new task to get started!
        </div>
      ) : (
        <div>
          {filteredTasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              allTasks={tasks}
              onUpdateTask={onUpdateTask}
              onDeleteTask={onDeleteTask}
              onAddDependency={onAddDependency}
              onRemoveDependency={onRemoveDependency}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskList;
