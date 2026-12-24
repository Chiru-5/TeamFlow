import React from 'react';
import { Calendar, FolderKanban, Pencil, Trash2, User } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { TaskComments } from './TaskComments';

export function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onStatusChange,
  onEdit,
  onDelete,
  canManage = false,
  commentsSection = null,
}) {
  if (!task) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} maxWidth="max-w-2xl">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge value={task.status} />
            <Badge value={task.priority} />
            {task.project?.name && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                <FolderKanban className="w-3.5 h-3.5" />
                {task.project.name}
              </span>
            )}
          </div>

          {canManage && (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => onEdit?.(task)}>
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => onDelete?.(task)}>
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
            Description
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/70 rounded-lg p-3.5 border border-slate-200 dark:border-slate-700">
            {task.description || 'No description provided.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Assigned to</p>
            <p className="mt-1 flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-medium">
              <User className="w-4 h-4 text-slate-400" />
              {task.assignedTo?.name || 'Unassigned'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Due date</p>
            <p className="mt-1 flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-medium">
              <Calendar className="w-4 h-4 text-slate-400" />
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
            </p>
          </div>
          <div>
            <label htmlFor="detail-status" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              Update status
            </label>
            <select
              id="detail-status"
              value={task.status}
              onChange={(e) => onStatusChange(task._id, e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {task.labels?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {task.labels.map((label) => (
              <span
                key={label}
                className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        {commentsSection || <TaskComments taskId={task._id} />}
      </div>
    </Modal>
  );
}
