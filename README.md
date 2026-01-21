# Task Dependency Manager

A full-stack web application for managing tasks with dependencies, featuring automatic status updates, circular dependency detection, and interactive graph visualization.

## Features

### Core Functionality
- ✅ **Task Management**: Create, update, and delete tasks with title and description
- ✅ **Dependency Management**: Add and remove dependencies between tasks
- ✅ **Circular Dependency Detection**: Automatically prevents circular dependencies (A → B → C → A)
- ✅ **Auto-Status Updates**: Task status updates automatically based on dependencies:
  - If ALL dependencies are 'completed' → status becomes 'in_progress' (ready to work)
  - If ANY dependency is 'blocked' → status becomes 'blocked'
  - If dependencies exist but not all completed → status remains 'pending'
- ✅ **Interactive Dependency Graph**: Visualize task dependencies using Canvas
- ✅ **Real-time Updates**: Changes reflect immediately across the UI

### Task Statuses
- **Pending**: Task has incomplete dependencies or hasn't started
- **In Progress**: All dependencies completed, task is ready to work on
- **Completed**: Task is finished
- **Blocked**: One or more dependencies are blocked

## Tech Stack

### Backend
- Django 6.0.1
- Django REST Framework
- SQLite database
- Python 3.13

### Frontend
- React 19.2
- Tailwind CSS for styling
- Canvas API for graph visualization
- Axios for API calls

## Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install django djangorestframework django-cors-headers
```

3. Run migrations:
```bash
python manage.py migrate
```

4. Start the development server:
```bash
python manage.py runserver
```

The backend API will be available at `http://127.0.0.1:8000/api/`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## API Endpoints

### Tasks
- `GET /api/tasks/` - List all tasks
- `POST /api/tasks/` - Create a new task
- `GET /api/tasks/{id}/` - Get task details
- `PATCH /api/tasks/{id}/` - Update task (including status)
- `DELETE /api/tasks/{id}/` - Delete task

### Dependencies
- `POST /api/tasks/{id}/dependencies/` - Add dependency
  - Body: `{"depends_on_id": <task_id>}`
- `DELETE /api/tasks/{id}/dependencies/` - Remove dependency
  - Body: `{"depends_on_id": <task_id>}`

## Usage

### Creating a Task
1. Fill in the "Add New Task" form on the right side
2. Enter a title (required) and optional description
3. Click "Create Task"

### Adding Dependencies
1. Click "Add Dependency" on any task
2. Select a task from the dropdown
3. Click "Add" to create the dependency
4. The system will prevent circular dependencies

### Viewing Dependencies
1. Click "Dependencies" button on any task to see:
   - Tasks this task depends on
   - Tasks that are blocked by this task
2. Color coding shows the status of each dependency

### Dependency Graph
1. Click "Show Dependency Graph" button
2. View an interactive visualization of all task dependencies
3. Nodes are color-coded by status
4. Arrows show dependency relationships
5. Hover over nodes to highlight them

### Status Updates
- Use the dropdown on each task to manually change status
- Status updates automatically when:
  - A dependency is completed
  - All dependencies are completed
  - A dependency becomes blocked

## Project Structure

```
task-dependency-manager/
├── backend/
│   ├── core/
│   │   ├── settings.py    # Django settings
│   │   └── urls.py        # Main URL routing
│   ├── tasks/
│   │   ├── models.py      # Task and TaskDependency models
│   │   ├── serializers.py # REST API serializers
│   │   ├── views.py       # API endpoints
│   │   ├── utils.py       # Circular dependency detection & status updates
│   │   └── urls.py        # Task API URLs
│   ├── manage.py
│   └── db.sqlite3
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskList.js         # Task list and task items
│   │   │   ├── TaskForm.js         # Create task form
│   │   │   └── DependencyGraph.js  # Canvas-based graph visualization
│   │   ├── App.js         # Main application component
│   │   ├── App.css        # Application styles
│   │   └── index.css      # Tailwind imports & global styles
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## Design Decisions

### Circular Dependency Detection
- Uses Depth-First Search (DFS) to detect cycles before adding dependencies
- Returns the full cycle path to show users the problem
- Prevents self-dependencies

### Auto-Status Update Algorithm
- Triggered when:
  - A dependency is added/removed
  - A task's status changes to 'completed'
- Evaluates all dependents and updates their status based on rules
- Cascading updates ensure consistency

### Graph Visualization
- Uses topological sorting for layered layout
- Canvas-based rendering for performance
- Color-coded by status for quick visual scanning
- Interactive hover effects

## Error Handling

The application handles various edge cases:
- Circular dependency attempts
- Self-dependency attempts
- Duplicate dependency attempts
- Invalid task references
- Network errors with user-friendly messages

## Future Enhancements

Potential improvements:
- User authentication and authorization
- Task priorities and deadlines
- Task assignment to users
- Comment system for tasks
- Export dependency graph as image
- Drag-and-drop graph layout
- Email notifications for status changes
- Task filtering and search
- PostgreSQL/MySQL for production

## Development Notes

- Backend uses SQLite for simplicity (can be changed to PostgreSQL/MySQL)
- CORS enabled for local development
- Frontend uses custom state management (no Redux/Zustand)
- Responsive design with Tailwind CSS
- No external graph visualization libraries (pure Canvas API)

## License

This project is for educational purposes.
