import React, { useEffect, useRef, useState } from 'react';

const STATUS_COLORS = {
  pending: '#FEF3C7',
  in_progress: '#DBEAFE',
  completed: '#D1FAE5',
  blocked: '#FEE2E2'
};

const STATUS_STROKE = {
  pending: '#F59E0B',
  in_progress: '#3B82F6',
  completed: '#10B981',
  blocked: '#EF4444'
};

function DependencyGraph({ tasks }) {
  const canvasRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [hoveredTask, setHoveredTask] = useState(null);
  const [positions, setPositions] = useState({});

  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const container = canvasRef.current.parentElement;
        setDimensions({
          width: container.clientWidth,
          height: Math.max(600, tasks.length * 80)
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [tasks.length]);

  useEffect(() => {
    calculatePositions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, dimensions]);

  const calculatePositions = () => {
    const newPositions = {};
    const padding = 100;
    const nodeWidth = 180;
    const nodeHeight = 60;

    // Build dependency graph
    const graph = {};
    const inDegree = {};
    
    tasks.forEach(task => {
      graph[task.id] = [];
      inDegree[task.id] = 0;
    });

    tasks.forEach(task => {
      task.dependencies_list.forEach(dep => {
        graph[dep.depends_on].push(task.id);
        inDegree[task.id]++;
      });
    });

    // Topological sort (layered layout)
    const layers = [];
    const queue = tasks.filter(task => inDegree[task.id] === 0).map(t => t.id);
    const tempInDegree = { ...inDegree };

    while (queue.length > 0) {
      const currentLayer = [...queue];
      layers.push(currentLayer);
      queue.length = 0;

      currentLayer.forEach(nodeId => {
        graph[nodeId].forEach(neighbor => {
          tempInDegree[neighbor]--;
          if (tempInDegree[neighbor] === 0) {
            queue.push(neighbor);
          }
        });
      });
    }

    // Position nodes
    const layerWidth = (dimensions.width - 2 * padding) / (layers.length || 1);
    
    layers.forEach((layer, layerIndex) => {
      const layerHeight = (dimensions.height - 2 * padding) / (layer.length || 1);
      
      layer.forEach((taskId, indexInLayer) => {
        newPositions[taskId] = {
          x: padding + layerIndex * layerWidth + nodeWidth / 2,
          y: padding + indexInLayer * layerHeight + nodeHeight / 2,
          width: nodeWidth,
          height: nodeHeight
        };
      });
    });

    setPositions(newPositions);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || Object.keys(positions).length === 0) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Draw edges first
    ctx.lineWidth = 2;
    tasks.forEach(task => {
      const taskPos = positions[task.id];
      if (!taskPos) return;

      task.dependencies_list.forEach(dep => {
        const depPos = positions[dep.depends_on];
        if (!depPos) return;

        // Draw arrow
        ctx.strokeStyle = STATUS_STROKE[dep.depends_on_status];
        ctx.fillStyle = STATUS_STROKE[dep.depends_on_status];
        ctx.beginPath();
        ctx.moveTo(depPos.x + depPos.width / 2, depPos.y);
        ctx.lineTo(taskPos.x - taskPos.width / 2, taskPos.y);
        ctx.stroke();

        // Draw arrowhead
        const angle = Math.atan2(
          taskPos.y - depPos.y,
          taskPos.x - taskPos.width / 2 - (depPos.x + depPos.width / 2)
        );
        const headLength = 10;
        ctx.beginPath();
        ctx.moveTo(taskPos.x - taskPos.width / 2, taskPos.y);
        ctx.lineTo(
          taskPos.x - taskPos.width / 2 - headLength * Math.cos(angle - Math.PI / 6),
          taskPos.y - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          taskPos.x - taskPos.width / 2 - headLength * Math.cos(angle + Math.PI / 6),
          taskPos.y - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();
      });
    });

    // Draw nodes
    tasks.forEach(task => {
      const pos = positions[task.id];
      if (!pos) return;

      const x = pos.x - pos.width / 2;
      const y = pos.y - pos.height / 2;

      // Node background
      ctx.fillStyle = STATUS_COLORS[task.status];
      ctx.strokeStyle = STATUS_STROKE[task.status];
      ctx.lineWidth = hoveredTask === task.id ? 4 : 2;
      
      ctx.beginPath();
      ctx.roundRect(x, y, pos.width, pos.height, 8);
      ctx.fill();
      ctx.stroke();

      // Node text
      ctx.fillStyle = '#000';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Truncate title if too long
      const maxLength = 20;
      const title = task.title.length > maxLength 
        ? task.title.substring(0, maxLength) + '...' 
        : task.title;
      
      ctx.fillText(title, pos.x, pos.y - 8);
      
      // Status text
      ctx.font = '11px Arial';
      ctx.fillText(task.status.replace('_', ' '), pos.x, pos.y + 10);
    });
  }, [tasks, positions, dimensions, hoveredTask]);

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let foundTask = null;
    for (const task of tasks) {
      const pos = positions[task.id];
      if (!pos) continue;

      if (
        x >= pos.x - pos.width / 2 &&
        x <= pos.x + pos.width / 2 &&
        y >= pos.y - pos.height / 2 &&
        y <= pos.y + pos.height / 2
      ) {
        foundTask = task.id;
        canvas.style.cursor = 'pointer';
        break;
      }
    }

    if (!foundTask) {
      canvas.style.cursor = 'default';
    }

    setHoveredTask(foundTask);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Dependency Graph</h2>
      
      {tasks.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No tasks to display in graph
        </div>
      ) : (
        <div className="border rounded overflow-auto">
          <canvas
            ref={canvasRef}
            width={dimensions.width}
            height={dimensions.height}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredTask(null)}
            className="bg-gray-50"
          />
        </div>
      )}

      <div className="mt-4 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-200 border-2 border-yellow-500 rounded"></div>
          <span>Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-200 border-2 border-blue-500 rounded"></div>
          <span>In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-200 border-2 border-green-500 rounded"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-200 border-2 border-red-500 rounded"></div>
          <span>Blocked</span>
        </div>
      </div>
    </div>
  );
}

export default DependencyGraph;
