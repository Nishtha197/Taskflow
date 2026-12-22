import React from 'react';
import { Task, TaskStatus } from '../../types';
import { StatusBadge, PriorityBadge } from '../common/Badge';
import { formatDate } from '../../utils/dateUtils';
import { useTasks } from '../../contexts/TaskContext';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface RecentTasksListProps {
  tasks: Task[];
}

export const RecentTasksList: React.FC<RecentTasksListProps> = ({ tasks }) => {
  const { openEditModal, updateTaskStatus } = useTasks();

  const handleToggle = async (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    const nextStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
    await updateTaskStatus(task._id, nextStatus);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Recent Tasks</h3>
          <p className="text-xs text-slate-500">Your latest work items and activity</p>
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
            <p className="text-xs font-medium text-slate-600">No tasks created yet</p>
            <p className="text-[11px] text-slate-400">Click "New Task" above to get started.</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              onClick={() => openEditModal(task)}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-brand-200 hover:bg-brand-50/20 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-3">
                <button
                  onClick={(e) => handleToggle(e, task)}
                  className="text-slate-400 hover:text-brand-600 transition-colors flex-shrink-0"
                  title={task.status === 'completed' ? 'Mark incomplete' : 'Mark completed'}
                >
                  {task.status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-50" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 hover:text-brand-600" />
                  )}
                </button>

                <div className="truncate">
                  <h4
                    className={`text-xs font-semibold truncate ${
                      task.status === 'completed'
                        ? 'line-through text-slate-400'
                        : 'text-slate-800 group-hover:text-brand-600'
                    }`}
                  >
                    {task.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 truncate">
                    Due: {formatDate(task.dueDate)} &bull; {task.category}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <PriorityBadge priority={task.priority} size="sm" />
                <StatusBadge status={task.status} size="sm" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
