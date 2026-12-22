export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyChartData {
  day: string;
  completed: number;
  created: number;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  todo: number;
  inProgress: number;
  overdue: number;
  completionPercentage: number;
  recentTasks: Task[];
  upcomingDeadlines: Task[];
  weeklyChart: WeeklyChartData[];
}

export interface TaskFilterParams {
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
  sortBy?: 'dueDate' | 'createdAt' | 'priority';
  sortOrder?: 'asc' | 'desc';
}
