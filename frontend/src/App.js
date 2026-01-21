import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import DependencyGraph from './components/DependencyGraph';
import './App.css';

const API_URL = 'http://127.0.0.1:8000/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showGraph, setShowGraph] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/tasks/`);
      setTasks(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch tasks. Make sure the backend server is running.');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (taskData) => {
    try {
      const response = await axios.post(`${API_URL}/tasks/`, taskData);
      setTasks([...tasks, response.data]);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data || 'Failed to create task' };
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      const response = await axios.patch(`${API_URL}/tasks/${taskId}/`, updates);
      setTasks(tasks.map(t => t.id === taskId ? response.data : t));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data || 'Failed to update task' };
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/tasks/${taskId}/`);
      setTasks(tasks.filter(t => t.id !== taskId));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data || 'Failed to delete task' };
    }
  };

  const addDependency = async (taskId, dependsOnId) => {
    try {
      const response = await axios.post(`${API_URL}/tasks/${taskId}/dependencies/`, {
        depends_on_id: dependsOnId
      });
      setTasks(tasks.map(t => t.id === taskId ? response.data : t));
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to add dependency';
      const path = err.response?.data?.path;
      return { success: false, error: errorMsg, path };
    }
  };

  const removeDependency = async (taskId, dependsOnId) => {
    try {
      const response = await axios.delete(`${API_URL}/tasks/${taskId}/dependencies/`, {
        data: { depends_on_id: dependsOnId }
      });
      setTasks(tasks.map(t => t.id === taskId ? response.data : t));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data || 'Failed to remove dependency' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Task Dependency Manager</h1>
          <p className="mt-2 text-gray-600">Manage tasks with dependencies and prevent circular references</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="mb-6">
          <button
            onClick={() => setShowGraph(!showGraph)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            {showGraph ? 'Show Task List' : 'Show Dependency Graph'}
          </button>
        </div>

        {showGraph ? (
          <DependencyGraph tasks={tasks} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <TaskList
                tasks={tasks}
                onUpdateTask={updateTask}
                onDeleteTask={deleteTask}
                onAddDependency={addDependency}
                onRemoveDependency={removeDependency}
              />
            </div>
            <div>
              <TaskForm onAddTask={addTask} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
