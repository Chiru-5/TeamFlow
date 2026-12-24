import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { StatCard } from '../components/dashboard/StatCard';
import { TaskCharts } from '../components/dashboard/TaskCharts';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';

export function DashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [stats, setStats] = useState({ byStatus: [], byPriority: [] });
  const [activities, setActivities] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [ov, st, act, dl] = await Promise.all([
          dashboardService.getOverview(),
          dashboardService.getTaskStatistics(),
          dashboardService.getRecentActivity(),
          dashboardService.getUpcomingDeadlines(),
        ]);
        if (!active) return;
        setOverview(ov);
        setStats(st);
        setActivities(act);
        setDeadlines(dl);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard data');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Here is a live overview of your projects, tasks, and upcoming deadlines.
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          View Projects
        </Link>
      </div>

      <Alert type="error" message={error} />

      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            title="Total Projects"
            value={overview.totalProjects}
            icon={FolderKanban}
            tone="indigo"
          />
          <StatCard
            title="Total Tasks"
            value={overview.totalTasks}
            icon={ListTodo}
            tone="slate"
          />
          <StatCard
            title="Completed Tasks"
            value={overview.completedTasks}
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatCard
            title="Pending Tasks"
            value={overview.pendingTasks}
            icon={Clock}
            tone="amber"
          />
          <StatCard
            title="Overdue Tasks"
            value={overview.overdueTasks}
            icon={AlertTriangle}
            tone="red"
          />
        </div>
      )}

      <TaskCharts byStatus={stats.byStatus} byPriority={stats.byPriority} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <Link to="/activity" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500">
              View all
            </Link>
          </div>
          {activities.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No recent activity recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {activities.map((item) => (
                <li key={item._id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800 dark:text-slate-200">{item.description}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.actor?.name || 'System'} • {item.project?.name || 'Project'}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h2>
            <Link to="/my-tasks" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500">
              My tasks
            </Link>
          </div>
          {deadlines.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No upcoming deadlines.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {deadlines.map((task) => {
                const isOverdue = new Date(task.dueDate) < new Date();
                return (
                  <li key={task._id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {task.project?.name} • {task.assignedTo?.name || 'Unassigned'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
                        isOverdue
                          ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
