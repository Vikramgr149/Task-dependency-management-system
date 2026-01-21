# Decisions and Design Notes

## Circular Dependency Detection
- **Approach:** Depth-First Search (DFS) over dependency edges (`TaskDependency`) before inserting a new edge.
- **Behavior:** If DFS finds the target node, we return the traversed path to show the cycle (e.g., A → B → C → A) and reject the write.
- **Time Complexity:** $O(V + E)$ in the task dependency graph; edges are only traversed once per check.
- **Why DFS:** Simple to implement without extra storage, provides the exact cycle path, and avoids maintaining auxiliary graph structures.

## Auto Status Update Rules
- If **any dependency** is `blocked` → task becomes `blocked`.
- Else if **all dependencies** are `completed` → task becomes `in_progress` (ready to work).
- Else if dependencies exist but not all completed → task stays `pending`.
- Tasks without dependencies keep their explicit status.

### Propagation
- When a task status changes to `completed`, dependents are revisited and updated using the above rules.
- This cascades until all affected tasks reflect the latest dependency states.

## Graph Visualization
- **Layout:** Layered by topological order (zero in-degree nodes first) for readability.
- **Rendering:** Canvas for lightweight, dependency arrows colored by dependency status.
- **Fallback:** If no tasks, graph shows an empty state instead of failing.

## Data Model
- `Task` with a status enum (`pending`, `in_progress`, `completed`, `blocked`).
- `TaskDependency` edges store `task` → `depends_on` with reverse relations for quick lookup.

## Error Handling
- Rejects self-dependencies and duplicates.
- Returns cycle path for clarity on failure.
- Uses DRF validation errors with HTTP 400/404 where appropriate.
