import React from 'react';
import { Task } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { PriorityBadge } from '../common/Badge';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { useTasks } from '../../contexts/TaskContext';
import { Link } from 'react-router-dom';

interface UpcomingDeadlinesProps {
  tasks: Task[];
}

export const UpcomingDeadlines: React.FC<UpcomingDeadlinesProps> = ({ tasks }) => {
  const { openEditModal } = useTasks();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Upcoming Deadlines</h3>
          <p className="text-xs text-slate-500">Tasks requiring your attention soon</p>
        </div>
        <Link
          to="/tasks"
          className="text-xs font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
        >
          <span>View all</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="flex-1 space-y-2.5">
        {tasks.length === 0 ? (
          <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center p-4 border border-dashed border-slate-200 rounded-xl">
            <Clock className="w-6 h-6 text-slate-300 mb-1.5" />
            <p className="text-xs font-medium text-slate-600">No imminent deadlines</p>
            <p className="text-[11px] text-slate-400">All current tasks are on schedule.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              onClick={() => openEditModal(task)}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-brand-200 hover:bg-brand-50/20 transition-all cursor-pointer group"
            >
              <div className="min-w-0 flex-1 pr-3">
                <h4 className="text-xs font-semibold text-slate-800 group-hover:text-brand-600 transition-colors truncate">
                  {task.title}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-2 py-0.5 rounded">
                    {task.category}
                  </span>
                  <PriorityBadge priority={task.priority} size="sm" />
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 flex-shrink-0">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
