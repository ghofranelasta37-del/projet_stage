import React from 'react';
import { isOverdue, isDueSoon, formatDate } from '../utils/dateUtils';
import { translateStatus, translateCategory } from '../utils/translations';

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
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

  const getPriorityBorder = (priority) => {
    const colors = {
      high: 'border-l-red-500',
      medium: 'border-l-yellow-500',
      low: 'border-l-green-500',
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className={`rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 border-l-4 ${
      taskIsOverdue 
        ? 'bg-red-50 dark:bg-red-900/20 border-l-red-600 dark:border-l-red-500 border-t border-r border-b border-red-200 dark:border-red-800' 
        : taskIsDueSoon
        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-l-yellow-500 dark:border-l-yellow-400 border-t border-r border-b border-yellow-200 dark:border-yellow-800'
        : `bg-white dark:bg-gray-800 ${getPriorityBorder(task.priority)} border-t border-r border-b border-gray-100 dark:border-gray-700`
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {task.title}
            </h3>
            <div className={`w-2.5 h-2.5 rounded-full ${getPriorityColor(task.priority)} shadow-sm`} 
                 title={`Priorité : ${task.priority === 'high' ? 'Élevée' : task.priority === 'medium' ? 'Moyenne' : 'Faible'}`} />
          </div>
          {task.description && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${getStatusColor(task.status)} shadow-sm`}>
          {task.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </span>
        <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${getCategoryColor(task.category)} shadow-sm`}>
          {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
        </span>
        {task.due_date && (
          <span className={`px-3 py-1.5 text-xs font-semibold rounded-full shadow-sm ${
            taskIsOverdue 
              ? 'bg-red-200 dark:bg-red-800 text-red-900 dark:text-red-200 border-2 border-red-400 dark:border-red-600 font-bold animate-pulse' 
              : taskIsDueSoon
              ? 'bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-200 border-2 border-yellow-400 dark:border-yellow-600 font-bold'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600'
          }`}>
            📅 {formatDate(task.due_date)}
            {taskIsOverdue && ' ⚠️ EN RETARD'}
            {!taskIsOverdue && taskIsDueSoon && ' ⏰ Bientôt'}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
          className="text-sm font-semibold border-2 border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm hover:border-indigo-400 transition-colors"
        >
          <option value="to_do">À faire</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Terminé</option>
          <option value="canceled">Annulé</option>
        </select>
        <div className="flex space-x-1.5">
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

export default TaskCard;
