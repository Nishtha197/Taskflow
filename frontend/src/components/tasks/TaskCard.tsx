import React, { useState } from 'react';
import { Task, TaskStatus } from '../../types';
import { PriorityBadge, CategoryBadge, StatusBadge } from '../common/Badge';
import { formatDate, isOverdue } from '../../utils/dateUtils';
import { useTasks } from '../../contexts/TaskContext';
import {
  Calendar,
  AlertCircle,
  MoreVertical,
  Pencil,
  Trash2,
  CheckCircle,
  Circle,
  Clock,
  ArrowRightCircle,
} from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onDragStart?: (e: React.DragEvent, taskId: string) => void;
  compact?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onDragStart,
  compact = false,
}) => {
  const { openEditModal, deleteTask, updateTaskStatus } = useTasks();
  const [showMenu, setShowMenu] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const overdue = isOverdue(task.dueDate, task.status);

  const handleToggleComplete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus: TaskStatus = task.status === 'completed' ? 'todo' : 'completed';
    await updateTaskStatus(task._id, nextStatus);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      setIsDeleting(true);
      try {
        await deleteTask(task._id);
      } finally {
        setIsDeleting(false);
        setShowMenu(false);
      }
    }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    const newStatus = e.target.value as TaskStatus;
    await updateTaskStatus(task._id, newStatus);
  };

  return (
    <div
      draggable={!!onDragStart}
      onDragStart={(e) => onDragStart && onDragStart(e, task._id)}
      className={`group relative bg-white rounded-xl border transition-all duration-150 ${
        task.status === 'completed'
          ? 'border-slate-200 bg-slate-50/50 opacity-80'
          : 'border-slate-200/90 hover:border-brand-200 hover:shadow-md'
      } ${compact ? 'p-3.5' : 'p-4'} shadow-sm`}
    >
      {/* Top row: Category, Priority, and Quick Menu */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <CategoryBadge category={task.category} />
          <PriorityBadge priority={task.priority} />
        </div>

        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu((prev) => !prev);
            }}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(false);
                }}
              />
              <div className="absolute right-0 mt-1 w-36 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    openEditModal(task);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5 text-slate-500" />
                  Edit Task
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  Delete Task
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Title & Checkbox */}
      <div className="flex items-start gap-2.5 mb-2">
        <button
          onClick={handleToggleComplete}
          className="mt-0.5 text-slate-400 hover:text-brand-600 transition-colors flex-shrink-0"
          title={task.status === 'completed' ? 'Mark incomplete' : 'Mark completed'}
        >
          {task.status === 'completed' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600 fill-emerald-50" />
          ) : (
            <Circle className="w-4 h-4 hover:border-brand-500" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <h4
            onClick={() => openEditModal(task)}
            className={`text-sm font-semibold text-slate-900 cursor-pointer hover:text-brand-600 transition-colors leading-snug line-clamp-2 ${
              task.status === 'completed' ? 'line-through text-slate-400' : ''
            }`}
          >
            {task.title}
          </h4>
          {task.description && !compact && (
            <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>
      </div>

      {/* Bottom row: Due date & Status switcher */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
        <div
          className={`flex items-center gap-1 font-medium ${
            overdue
              ? 'text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md'
              : 'text-slate-500'
          }`}
        >
          {overdue ? (
            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>{formatDate(task.dueDate)}</span>
        </div>

        <div className="flex items-center">
          <select
            value={task.status}
            onChange={handleStatusChange}
            className="text-[11px] font-medium bg-slate-50 border border-slate-200 rounded-md px-2 py-1 text-slate-700 hover:bg-slate-100 cursor-pointer focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
    </div>
  );
};
