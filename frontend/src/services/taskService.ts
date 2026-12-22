import api from './api';
import { Task, TaskFilterParams, TaskStats } from '../types';

export const taskService = {
  async getTasks(params?: TaskFilterParams): Promise<Task[]> {
    const response = await api.get<{ success: boolean; count: number; tasks: Task[] }>(
      '/tasks',
      { params }
    );
    return response.data.tasks;
  },

  async getTaskById(id: string): Promise<Task> {
    const response = await api.get<{ success: boolean; task: Task }>(`/tasks/${id}`);
    return response.data.task;
  },

  async createTask(data: {
    title: string;
    description?: string;
    category?: string;
    priority?: string;
    status?: string;
    dueDate: string;
  }): Promise<Task> {
    const response = await api.post<{ success: boolean; task: Task }>('/tasks', data);
    return response.data.task;
  },

  async updateTask(
    id: string,
    data: Partial<{
      title: string;
      description: string;
      category: string;
      priority: string;
      status: string;
      dueDate: string;
    }>
  ): Promise<Task> {
    const response = await api.put<{ success: boolean; task: Task }>(`/tasks/${id}`, data);
    return response.data.task;
  },

  async deleteTask(id: string): Promise<string> {
    const response = await api.delete<{ success: boolean; message: string; taskId: string }>(
      `/tasks/${id}`
    );
    return response.data.taskId;
  },

  async getTaskStats(): Promise<TaskStats> {
    const response = await api.get<{ success: boolean; stats: TaskStats }>(
      '/tasks/stats/summary'
    );
    return response.data.stats;
  },
};
