import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTasks } from '../contexts/TaskContext';
import { StatCard } from '../components/dashboard/StatCard';
import { ProductivityChart } from '../components/dashboard/ProductivityChart';
import { UpcomingDeadlines } from '../components/dashboard/UpcomingDeadlines';
import { RecentTasksList } from '../components/dashboard/RecentTasksList';
import { Button } from '../components/common/Button';
import {
  CheckSquare,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Percent,
  Plus,
  RefreshCw,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { stats, isStatsLoading, fetchStats, openCreateModal } = useTasks();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const defaultWeekly = [
    { day: 'Mon', completed: 0, created: 0 },
    { day: 'Tue', completed: 0, created: 0 },
    { day: 'Wed', completed: 0, created: 0 },
    { day: 'Thu', completed: 0, created: 0 },
    { day: 'Fri', completed: 0, created: 0 },
    { day: 'Sat', completed: 0, created: 0 },
    { day: 'Sun', completed: 0, created: 0 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {user?.name || 'Developer'}!
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Here is your live productivity overview. All metrics are backed by your genuine database records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchStats()}
            isLoading={isStatsLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh Stats
          </Button>
          <Button
            size="sm"
            onClick={() => openCreateModal()}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            New Task
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tasks */}
        <StatCard
          title="Total Tasks"
          value={stats?.total ?? 0}
          subtitle="All tasks across categories"
          icon={CheckSquare}
          variant="purple"
        />

        {/* Completed Tasks */}
        <StatCard
          title="Completed"
          value={stats?.completed ?? 0}
          subtitle={`${stats?.completionPercentage ?? 0}% overall completion`}
          icon={CheckCircle2}
          variant="emerald"
          progress={stats?.completionPercentage ?? 0}
        />

        {/* Pending Tasks */}
        <StatCard
          title="Pending"
          value={stats?.pending ?? 0}
          subtitle={`${stats?.todo ?? 0} To Do &bull; ${stats?.inProgress ?? 0} In Progress`}
          icon={Clock}
          variant="amber"
        />

        {/* Overdue Tasks */}
        <StatCard
          title="Overdue"
          value={stats?.overdue ?? 0}
          subtitle="Past due deadline"
          icon={AlertTriangle}
          variant="rose"
        />
      </div>

      {/* Weekly Chart */}
      <div>
        <ProductivityChart data={stats?.weeklyChart || defaultWeekly} />
      </div>

      {/* Two Column Section: Upcoming Deadlines & Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingDeadlines tasks={stats?.upcomingDeadlines || []} />
        <RecentTasksList tasks={stats?.recentTasks || []} />
      </div>
    </div>
  );
};
