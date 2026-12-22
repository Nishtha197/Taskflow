import React, { useState } from 'react';
import { Task, TaskStatus } from '../../types';
import { TaskCard } from './TaskCard';
import { useTasks } from '../../contexts/TaskContext';
import { Plus, CircleDot, Clock, CheckCircle2 } from 'lucide-react';

export const KanbanBoard: React.FC = () => {
  const { tasks, updateTaskStatus, openCreateModal } = useTasks();
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const columns: {
    status: TaskStatus;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    badgeBg: string;
  }[] = [
    {
      status: 'todo',
      title: 'To Do',
      icon: CircleDot,
      color: 'text-slate-700',
      badgeBg: 'bg-slate-100 text-slate-700',
    },
    {
      status: 'in_progress',
      title: 'In Progress',
      icon: Clock,
      color: 'text-indigo-700',
      badgeBg: 'bg-indigo-50 text-indigo-700',
    },
    {
      status: 'completed',
      title: 'Completed',
      icon: CheckCircle2,
      color: 'text-emerald-700',
      badgeBg: 'bg-emerald-50 text-emerald-700',
    },
  ];

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (taskId) {
      const task = tasks.find((t) => t._id === taskId);
      if (task && task.status !== targetStatus) {
        await updateTaskStatus(taskId, targetStatus);
      }
    }
    setDraggedTaskId(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full items-start">
      {columns.map((col) => {
        const Icon = col.icon;
        const columnTasks = tasks.filter((t) => t.status === col.status);
        const isTarget = dragOverColumn === col.status;

        return (
          <div
            key={col.status}
            onDragOver={(e) => handleDragOver(e, col.status)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.status)}
            className={`flex flex-col rounded-2xl bg-slate-100/70 border transition-all duration-150 p-4 min-h-[500px] ${
              isTarget
                ? 'border-brand-400 bg-brand-50/40 ring-2 ring-brand-200'
                : 'border-slate-200/80'
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${col.color}`} />
                <h3 className="text-sm font-semibold text-slate-800">{col.title}</h3>
                <span
                  className={`text-xs font-bold rounded-full px-2 py-0.5 ${col.badgeBg}`}
                >
                  {columnTasks.length}
                </span>
              </div>

              <button
                onClick={() => openCreateModal(col.status)}
                className="p-1 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-white transition-colors"
                title={`Add task to ${col.title}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task list container */}
            <div className="flex-1 space-y-3 overflow-y-auto">
              {columnTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-slate-200/80 rounded-xl my-2">
                  <p className="text-xs text-slate-400 font-medium">No tasks here yet</p>
                  <button
                    onClick={() => openCreateModal(col.status)}
                    className="mt-2 text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    + Add task
                  </button>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onDragStart={handleDragStart}
                    compact
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
