import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Task, TaskStats, TaskFilterParams, TaskStatus } from '../types';
import { taskService } from '../services/taskService';
import { useAuth } from './AuthContext';

interface TaskContextType {
  tasks: Task[];
  stats: TaskStats | null;
  isLoading: boolean;
  isStatsLoading: boolean;
  error: string | null;
  filters: TaskFilterParams;
  categories: string[];
  isModalOpen: boolean;
  editingTask: Task | null;
  setFilters: React.Dispatch<React.SetStateAction<TaskFilterParams>>;
  resetFilters: () => void;
  fetchTasks: () => Promise<void>;
  fetchStats: () => Promise<void>;
  createTask: (data: {
    title: string;
    description?: string;
    category?: string;
    priority?: string;
    status?: string;
    dueDate: string;
  }) => Promise<Task>;
  updateTask: (
    id: string,
    data: Partial<{
      title: string;
      description: string;
      category: string;
      priority: string;
      status: string;
      dueDate: string;
    }>
  ) => Promise<Task>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  openCreateModal: (defaultStatus?: TaskStatus) => void;
  openEditModal: (task: Task) => void;
  closeModal: () => void;
  defaultStatusForModal?: TaskStatus;
}

const defaultFilters: TaskFilterParams = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isStatsLoading, setIsStatsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilterParams>(defaultFilters);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatusForModal, setDefaultStatusForModal] = useState<TaskStatus | undefined>(undefined);

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasks(filters);
      setTasks(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, filters]);

  const fetchStats = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsStatsLoading(true);
    try {
      const data = await taskService.getTaskStats();
      setStats(data);
    } catch (err: any) {
      console.warn('Failed to fetch stats:', err.message);
    } finally {
      setIsStatsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    } else {
      setTasks([]);
      setStats(null);
    }
  }, [isAuthenticated, fetchTasks]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchStats();
    }
  }, [isAuthenticated, fetchStats]);

  // Derive unique categories from existing tasks
  const categories = Array.from(
    new Set([
      'Work',
      'Personal',
      'Design',
      'Development',
      'Marketing',
      ...tasks.map((t) => t.category).filter(Boolean),
    ])
  );

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const createTask = async (data: {
    title: string;
    description?: string;
    category?: string;
    priority?: string;
    status?: string;
    dueDate: string;
  }) => {
    const newTask = await taskService.createTask(data);
    // Refresh both task list and stats
    await Promise.all([fetchTasks(), fetchStats()]);
    return newTask;
  };

  const updateTask = async (
    id: string,
    data: Partial<{
      title: string;
      description: string;
      category: string;
      priority: string;
      status: string;
      dueDate: string;
    }>
  ) => {
    const updated = await taskService.updateTask(id, data);
    setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
    await fetchStats();
    return updated;
  };

  const updateTaskStatus = async (id: string, newStatus: TaskStatus) => {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t))
    );
    try {
      await taskService.updateTask(id, { status: newStatus });
      await fetchStats();
    } catch (err: any) {
      // Revert if error
      await fetchTasks();
      throw err;
    }
  };

  const deleteTask = async (id: string) => {
    // Optimistic removal
    setTasks((prev) => prev.filter((t) => t._id !== id));
    try {
      await taskService.deleteTask(id);
      await fetchStats();
    } catch (err: any) {
      await fetchTasks();
      throw err;
    }
  };

  const openCreateModal = (status?: TaskStatus) => {
    setEditingTask(null);
    setDefaultStatusForModal(status);
    setIsModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setDefaultStatusForModal(undefined);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    setDefaultStatusForModal(undefined);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        isLoading,
        isStatsLoading,
        error,
        filters,
        categories,
        isModalOpen,
        editingTask,
        defaultStatusForModal,
        setFilters,
        resetFilters,
        fetchTasks,
        fetchStats,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
        openCreateModal,
        openEditModal,
        closeModal,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
