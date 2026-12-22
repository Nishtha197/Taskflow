import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'purple' | 'emerald' | 'amber' | 'rose' | 'slate';
  progress?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'purple',
  progress,
}) => {
  const styles = {
    purple: {
      bg: 'bg-white',
      border: 'border-slate-200/80',
      iconBg: 'bg-brand-50 text-brand-600',
      barColor: 'bg-brand-600',
    },
    emerald: {
      bg: 'bg-white',
      border: 'border-slate-200/80',
      iconBg: 'bg-emerald-50 text-emerald-600',
      barColor: 'bg-emerald-500',
    },
    amber: {
      bg: 'bg-white',
      border: 'border-slate-200/80',
      iconBg: 'bg-amber-50 text-amber-600',
      barColor: 'bg-amber-500',
    },
    rose: {
      bg: 'bg-white',
      border: 'border-slate-200/80',
      iconBg: 'bg-rose-50 text-rose-600',
      barColor: 'bg-rose-500',
    },
    slate: {
      bg: 'bg-white',
      border: 'border-slate-200/80',
      iconBg: 'bg-slate-100 text-slate-600',
      barColor: 'bg-slate-600',
    },
  };

  const current = styles[variant] || styles.purple;

  return (
    <div
      className={`rounded-2xl border ${current.border} ${current.bg} p-5 shadow-sm transition-all hover:shadow-md`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 tracking-tight">{value}</h3>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>

        <div className={`p-3 rounded-xl ${current.iconBg} flex-shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {progress !== undefined && (
        <div className="mt-4">
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full ${current.barColor} transition-all duration-500 rounded-full`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
