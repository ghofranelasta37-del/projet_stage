import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { isOverdue, isDueSoon, formatDate } from '../utils/dateUtils';
import { translateCategory } from '../utils/translations';

function KanbanTask({ task, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'bg-red-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500',
    };
    return colors[priority] || colors.medium;
  };

  const getCategoryColor = (category) => {
    const colors = {
      personal: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200',
      work: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200',
      other: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
    };
    return colors[category] || colors.other;
  };


  const taskIsOverdue = isOverdue(task.due_date, task.status);
  const taskIsDueSoon = isDueSoon(task.due_date, 3, task.status);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`rounded-lg shadow-md hover:shadow-lg transition-shadow p-4 mb-3 border-l-4 cursor-grab active:cursor-grabbing ${
        taskIsOverdue 
          ? 'bg-red-50 dark:bg-red-900/20 border-l-red-600 dark:border-l-red-500 border-2 border-red-300 dark:border-red-800' 
          : taskIsDueSoon
          ? 'bg-yellow-50 dark:bg-yellow-900/20 border-l-yellow-500 dark:border-l-yellow-400 border-2 border-yellow-300 dark:border-yellow-800'
          : 'bg-white dark:bg-gray-800 border-indigo-500 dark:border-indigo-600'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm flex-1 pr-2">
          {task.title}
        </h4>
        <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)} flex-shrink-0`} />
      </div>
      
      {task.description && (
        <p className="text-xs text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getCategoryColor(task.category)}`}>
          {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
        </span>
        {task.due_date && (
          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
            taskIsOverdue 
              ? 'bg-red-200 dark:bg-red-800 text-red-900 dark:text-red-200 border-2 border-red-400 dark:border-red-600 font-bold' 
              : taskIsDueSoon
              ? 'bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-200 border-2 border-yellow-400 dark:border-yellow-600 font-bold'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
          }`}>
            📅 {formatDate(task.due_date)}
            {taskIsOverdue && ' ⚠️ EN RETARD'}
            {!taskIsOverdue && taskIsDueSoon && ' ⏰ Bientôt'}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {task.priority === 'high' ? 'Élevée' : task.priority === 'medium' ? 'Moyenne' : 'Faible'}
        </span>
        <div className="flex space-x-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="px-2 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded transition-colors"
            title="Modifier"
          >
            ✏️
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="px-2 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
            title="Supprimer"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({ id, title, tasks, onEdit, onDelete }) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[280px] bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border-2 transition-colors ${
        isOver ? 'border-indigo-400 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30' : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm uppercase tracking-wide">
          {title}
        </h3>
        <span className="bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-semibold px-2.5 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>
      <SortableContext
        items={tasks.map(t => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2 min-h-[200px]">
          {tasks.map((task) => (
            <KanbanTask
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

function KanbanBoard({ tasks, onStatusChange, onEdit, onDelete }) {
  const [activeId, setActiveId] = React.useState(null);
  const [columns, setColumns] = React.useState({
    to_do: [],
    in_progress: [],
    completed: [],
    canceled: [],
  });

  React.useEffect(() => {
    const grouped = {
      to_do: [],
      in_progress: [],
      completed: [],
      canceled: [],
    };
    
    tasks.forEach(task => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });
    
    setColumns(grouped);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find which column the task was dropped on
    const statusMap = {
      'column-to_do': 'to_do',
      'column-in_progress': 'in_progress',
      'column-completed': 'completed',
      'column-canceled': 'canceled',
    };

    // Check if dropped on a column
    let newStatus = statusMap[overId];
    
    // If not dropped on a column, check if dropped on another task
    if (!newStatus) {
      const targetTask = tasks.find(t => t.id === overId);
      if (targetTask) {
        newStatus = targetTask.status;
      }
    }

    // Update task status if it changed
    if (newStatus) {
      const task = tasks.find(t => t.id === activeId);
      if (task && task.status !== newStatus) {
        onStatusChange(activeId, newStatus);
      }
    }
  };

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  const columnConfig = [
    { id: 'column-to_do', status: 'to_do', title: 'À faire', color: 'border-gray-300' },
    { id: 'column-in_progress', status: 'in_progress', title: 'En cours', color: 'border-blue-300' },
    { id: 'column-completed', status: 'completed', title: 'Terminé', color: 'border-green-300' },
    { id: 'column-canceled', status: 'canceled', title: 'Annulé', color: 'border-red-300' },
  ];

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columnConfig.map((column) => (
          <div
            key={column.id}
            id={column.id}
            className="flex-1 min-w-[280px]"
          >
            <KanbanColumn
              id={column.id}
              title={column.title}
              tasks={columns[column.status] || []}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 border-l-4 border-indigo-500 dark:border-indigo-600 opacity-90">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-2">
              {activeTask.title}
            </h4>
            {activeTask.description && (
              <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                {activeTask.description}
              </p>
            )}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default KanbanBoard;
