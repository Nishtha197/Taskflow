import React from 'react';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { Button } from '../components/common/Button';
import { useTasks } from '../contexts/TaskContext';
import { Plus } from 'lucide-react';

export const KanbanPage: React.FC = () => {
  const { openCreateModal } = useTasks();

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Kanban Board
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Drag and drop tasks between workflow stages or use the status switcher on cards.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => openCreateModal()}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          New Task
        </Button>
      </div>

      {/* Board */}
      <div className="flex-1 min-h-0">
        <KanbanBoard />
      </div>
    </div>
  );
};
