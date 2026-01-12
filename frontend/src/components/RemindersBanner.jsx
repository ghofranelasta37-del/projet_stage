import React from 'react';
import { isOverdue, isDueSoon, getDaysUntilDue, formatDate } from '../utils/dateUtils';

function RemindersBanner({ tasks }) {
  const overdueTasks = tasks.filter(task => 
    task.due_date && isOverdue(task.due_date, task.status)
  );

  const upcomingTasks = tasks.filter(task => 
    task.due_date && 
    !isOverdue(task.due_date, task.status) && 
    isDueSoon(task.due_date, 3, task.status)
  );

  if (overdueTasks.length === 0 && upcomingTasks.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 space-y-3">
      {/* Overdue Tasks Alert */}
      {overdueTasks.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 dark:border-red-600 rounded-lg p-4 shadow-md">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-bold text-red-800 dark:text-red-300 mb-2">
                ⚠️ {overdueTasks.length} Tâche{overdueTasks.length !== 1 ? 's' : ''} en Retard
              </h3>
              <div className="space-y-1">
                {overdueTasks.slice(0, 3).map((task) => {
                  const daysOverdue = Math.abs(getDaysUntilDue(task.due_date));
                  return (
                    <div key={task.id} className="text-sm text-red-700 dark:text-red-300 flex items-center justify-between">
                      <span className="font-medium">{task.title}</span>
                      <span className="text-xs bg-red-200 dark:bg-red-800 px-2 py-0.5 rounded">
                        {daysOverdue} jour{daysOverdue !== 1 ? 's' : ''} de retard
                      </span>
                    </div>
                  );
                })}
                {overdueTasks.length > 3 && (
                  <div className="text-xs text-red-600 dark:text-red-400 font-medium">
                    +{overdueTasks.length - 3} autre{overdueTasks.length - 3 !== 1 ? 's' : ''} tâche{overdueTasks.length - 3 !== 1 ? 's' : ''} en retard
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Deadlines Reminder */}
      {upcomingTasks.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 dark:border-yellow-600 rounded-lg p-4 shadow-md">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <h3 className="text-sm font-bold text-yellow-800 dark:text-yellow-300 mb-2">
                📅 {upcomingTasks.length} Échéance{upcomingTasks.length !== 1 ? 's' : ''} à Venir (3 Prochains Jours)
              </h3>
              <div className="space-y-1">
                {upcomingTasks
                  .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
                  .slice(0, 3)
                  .map((task) => {
                    const daysUntil = getDaysUntilDue(task.due_date);
                    return (
                    <div key={task.id} className="text-sm text-yellow-700 dark:text-yellow-300 flex items-center justify-between">
                      <span className="font-medium">{task.title}</span>
                      <span className="text-xs bg-yellow-200 dark:bg-yellow-800 px-2 py-0.5 rounded">
                          {daysUntil === 0 ? 'Aujourd\'hui' : daysUntil === 1 ? 'Demain' : `Dans ${daysUntil} jours`}
                        </span>
                      </div>
                    );
                  })}
                {upcomingTasks.length > 3 && (
                  <div className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">
                    +{upcomingTasks.length - 3} autre{upcomingTasks.length - 3 !== 1 ? 's' : ''} tâche{upcomingTasks.length - 3 !== 1 ? 's' : ''} à venir
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RemindersBanner;
