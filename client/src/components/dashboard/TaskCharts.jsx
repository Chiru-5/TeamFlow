import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const STATUS_COLORS = {
  TODO: '#94a3b8',
  IN_PROGRESS: '#6366f1',
  IN_REVIEW: '#f59e0b',
  COMPLETED: '#10b981',
};

const PRIORITY_COLORS = {
  LOW: '#94a3b8',
  MEDIUM: '#3b82f6',
  HIGH: '#f59e0b',
  URGENT: '#ef4444',
};

export function TaskCharts({ byStatus = [], byPriority = [] }) {
  const hasTasks = byStatus.some((item) => item.count > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Task Completion &amp; Status
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Distribution across workflow stages
        </p>
        <div className="h-64 mt-4">
          {!hasTasks ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              No task data available yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byStatus} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {byStatus.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Task Priority Distribution
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Breakdown by urgency level
        </p>
        <div className="h-64 mt-4 flex flex-col sm:flex-row items-center">
          {!hasTasks ? (
            <div className="w-full h-full flex items-center justify-center text-sm text-slate-400">
              No priority data available yet
            </div>
          ) : (
            <>
              <div className="w-full sm:w-3/5 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byPriority}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {byPriority.map((entry) => (
                        <Cell
                          key={entry.priority}
                          fill={PRIORITY_COLORS[entry.priority] || '#6366f1'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full sm:w-2/5 space-y-2 px-2">
                {byPriority.map((item) => (
                  <div key={item.priority} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: PRIORITY_COLORS[item.priority] }}
                      />
                      <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                    </div>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
