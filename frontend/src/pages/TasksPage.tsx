import React, { useState } from 'react';
import { useTasks } from '../contexts/TaskContext';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import {
  Plus,
  LayoutGrid,
  List as ListIcon,
  CheckSquare,
  SearchX,
  Loader2,
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const { tasks, isLoading, openCreateModal, filters, resetFilters } = useTasks();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const isFiltering =
    !!filters.search ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.category !== 'all';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              All Tasks
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
              {tasks.length}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Create, filter, sort, and organize all your tasks in one unified view.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-slate-100 text-brand-600 font-semibold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-slate-100 text-brand-600 font-semibold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
              title="List View"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          <Button
            size="sm"
            onClick={() => openCreateModal()}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Task
          </Button>
        </div>
      </div>

      {/* Filters Bar */}
      <TaskFilters />

      {/* Task List / Grid Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600 mb-2" />
          <p className="text-xs font-medium text-slate-500">Loading your tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        isFiltering ? (
          <EmptyState
            icon={SearchX}
            title="No matching tasks found"
            description="No tasks match your current filter and search criteria. Try clearing some filters."
            actionLabel="Reset All Filters"
            onAction={resetFilters}
          />
        ) : (
          <EmptyState
            icon={CheckSquare}
            title="Your task list is empty"
            description="You don't have any tasks scheduled yet. Start by creating your very first task!"
            actionLabel="Create Your First Task"
            onAction={() => openCreateModal()}
          />
        )
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
};
