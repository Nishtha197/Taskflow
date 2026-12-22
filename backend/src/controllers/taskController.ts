import { Response, NextFunction } from 'express';
import { AuthRequest, TaskPriority, TaskStatus } from '../types/index.js';
import { Task } from '../models/Task.js';

// GET /api/tasks
export const getTasks = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const { status, priority, category, search, sortBy, sortOrder } = req.query;

    const query: any = { userId: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Sorting
    let sortField = 'createdAt';
    if (sortBy === 'dueDate') {
      sortField = 'dueDate';
    } else if (sortBy === 'priority') {
      sortField = 'priority';
    }

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const tasks = await Task.find(query).sort({ [sortField]: sortDirection });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
export const getTaskById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to view it',
      });
      return;
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks
export const createTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const { title, description, category, priority, status, dueDate } = req.body;

    if (!title || title.trim() === '') {
      res.status(400).json({
        success: false,
        message: 'Task title is required',
      });
      return;
    }

    if (!dueDate) {
      res.status(400).json({
        success: false,
        message: 'Task due date is required',
      });
      return;
    }

    const validPriorities: TaskPriority[] = ['low', 'medium', 'high'];
    const validStatuses: TaskStatus[] = ['todo', 'in_progress', 'completed'];

    const chosenPriority = validPriorities.includes(priority) ? priority : 'medium';
    const chosenStatus = validStatuses.includes(status) ? status : 'todo';

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      category: category && category.trim() ? category.trim() : 'General',
      priority: chosenPriority,
      status: chosenStatus,
      dueDate: new Date(dueDate),
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
export const updateTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to modify it',
      });
      return;
    }

    const { title, description, category, priority, status, dueDate } = req.body;

    if (title !== undefined) {
      if (title.trim() === '') {
        res.status(400).json({
          success: false,
          message: 'Title cannot be empty',
        });
        return;
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      task.description = description.trim();
    }

    if (category !== undefined) {
      task.category = category.trim() || 'General';
    }

    if (priority !== undefined) {
      const validPriorities: TaskPriority[] = ['low', 'medium', 'high'];
      if (!validPriorities.includes(priority)) {
        res.status(400).json({
          success: false,
          message: 'Priority must be low, medium, or high',
        });
        return;
      }
      task.priority = priority;
    }

    if (status !== undefined) {
      const validStatuses: TaskStatus[] = ['todo', 'in_progress', 'completed'];
      if (!validStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Status must be todo, in_progress, or completed',
        });
        return;
      }
      task.status = status;
    }

    if (dueDate !== undefined) {
      task.dueDate = new Date(dueDate);
    }

    await task.save();

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
export const deleteTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found or you do not have permission to delete it',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      taskId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats/summary
export const getTaskStats = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authorized' });
      return;
    }

    const userId = req.user._id;
    const now = new Date();
    // Normalize today to start of day in UTC/local
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Fetch all user's tasks
    const allTasks = await Task.find({ userId }).sort({ createdAt: -1 });

    const total = allTasks.length;
    let completed = 0;
    let todo = 0;
    let inProgress = 0;
    let overdue = 0;

    allTasks.forEach((task) => {
      if (task.status === 'completed') {
        completed++;
      } else {
        if (task.status === 'todo') todo++;
        if (task.status === 'in_progress') inProgress++;

        // If dueDate is before start of today, it's overdue
        if (new Date(task.dueDate) < startOfToday) {
          overdue++;
        }
      }
    });

    const pending = todo + inProgress;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Recent 5 tasks
    const recentTasks = allTasks.slice(0, 5);

    // Upcoming deadlines: non-completed tasks sorted by due date ascending
    const upcomingDeadlines = allTasks
      .filter((t) => t.status !== 'completed' && new Date(t.dueDate) >= startOfToday)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 5);

    // Weekly productivity chart: last 7 days data
    // We compute how many tasks were completed or created on each of the last 7 days
    const daysMap: { [key: string]: { day: string; completed: number; created: number } } = {};
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const dayName = dayNames[d.getDay()];
      daysMap[key] = { day: dayName, completed: 0, created: 0 };
    }

    allTasks.forEach((task) => {
      const createdKey = new Date(task.createdAt).toISOString().split('T')[0];
      if (daysMap[createdKey]) {
        daysMap[createdKey].created++;
      }

      if (task.status === 'completed') {
        const updatedKey = new Date(task.updatedAt).toISOString().split('T')[0];
        if (daysMap[updatedKey]) {
          daysMap[updatedKey].completed++;
        }
      }
    });

    const weeklyChart = Object.values(daysMap);

    res.status(200).json({
      success: true,
      stats: {
        total,
        completed,
        pending,
        todo,
        inProgress,
        overdue,
        completionPercentage,
        recentTasks,
        upcomingDeadlines,
        weeklyChart,
      },
    });
  } catch (error) {
    next(error);
  }
};
