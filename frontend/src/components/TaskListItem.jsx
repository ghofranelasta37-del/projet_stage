import React from 'react';
import { isOverdue, isDueSoon, formatDate } from '../utils/dateUtils';
import { translateStatus, translateCategory } from '../utils/translations';

function TaskListItem({ task, onEdit, onDelete, onStatusChange }) {
  const getStatusColor = (status) => {
    const colors = {
      to_do: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
      in_progress: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200',
      completed: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200',
      canceled: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200',
    };
    return colors[status] || colors.to_do;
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
    <div className={`rounded-lg shadow-md hover:shadow-lg transition-all duration-200 p-4 border-l-4 ${
      taskIsOverdue 
        ? 'bg-red-50 dark:bg-red-900/20 border-l-red-600 dark:border-l-red-500 border-t border-r border-b border-red-200 dark:border-red-800' 
        : taskIsDueSoon
        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-l-yellow-500 dark:border-l-yellow-400 border-t border-r border-b border-yellow-200 dark:border-yellow-800'
        : 'bg-white dark:bg-gray-800 border-indigo-500 dark:border-indigo-600 border-t border-r border-b border-gray-100 dark:border-gray-700'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.priority)} shadow-sm`} 
               title={`Priorité : ${task.priority === 'high' ? 'Élevée' : task.priority === 'medium' ? 'Moyenne' : 'Faible'}`} />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 truncate">
                {task.title}
              </h3>
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
                {task.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
            </div>
            {task.description && (
              <p className="text-sm text-gray-600 dark:text-gray-300 truncate mb-2">
                {task.description}
              </p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${getCategoryColor(task.category)}`}>
                {translateCategory(task.category)}
              </span>
              {task.due_date && (
                <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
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
          </div>
        </div>

        <div className="flex items-center space-x-3 ml-4">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            className="text-sm font-semibold border-2 border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
          >
            <option value="to_do">À faire</option>
            <option value="in_progress">En cours</option>
            <option value="completed">Terminé</option>
            <option value="canceled">Annulé</option>
          </select>
          <button
            onClick={() => onEdit(task)}
            className="px-2.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors shadow-sm"
            title="Modifier la tâche"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors shadow-sm"
            title="Supprimer la tâche"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskListItem;
