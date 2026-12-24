import React, { useCallback, useEffect, useState } from 'react';
import { Activity as ActivityIcon } from 'lucide-react';
import { activityService } from '../services/activityService';
import { Spinner } from '../components/common/Spinner';
import { Alert } from '../components/common/Alert';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';

export function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadActivity = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const data = await activityService.getFeed({ page, limit: 20 });
      setActivities(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load activity feed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity(1);
  }, [loadActivity]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Activity Timeline</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Audit trail of project updates, task assignments, status transitions, and comments.
        </p>
      </div>

      <Alert type="error" message={error} />

      {loading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : activities.length === 0 ? (
        <EmptyState
          icon={ActivityIcon}
          title="No activity yet"
          description="Actions across your projects and tasks will appear here."
        />
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
          {activities.map((item) => (
            <div key={item._id} className="p-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.description}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {item.actor?.name || 'System'} • {item.project?.name || 'Project'}
                  {item.task?.title ? ` • ${item.task.title}` : ''}
                </p>
              </div>
              <span className="text-xs text-slate-400 shrink-0">
                {new Date(item.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={pagination.page <= 1}
            onClick={() => loadActivity(pagination.page - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-slate-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => loadActivity(pagination.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
