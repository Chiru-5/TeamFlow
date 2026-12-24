import React from 'react';
import { Calendar, MessageSquare, User } from 'lucide-react';
import { Badge } from '../common/Badge';

export function TaskCard({
  task,
  onSelect,
  onStatusChange,
  draggable = false,
  onDragStart,
}) {
  const isOverdue =
    task.dueDate && task.status !== 'COMPLETED' && new Date(task.dueDate) < new Date();

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, task)}
      onClick={() => onSelect?.(task)}
      className={`bg-white rounded-lg border border-slate-200 p-3.5 shadow-sm hover:border-indigo-300 transition-colors cursor-pointer ${
        draggable ? 'active:opacity-75' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900 line-clamp-2">{task.title}</h4>
        <Badge value={task.priority} className="shrink-0" />
      </div>

      {task.labels?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {task.labels.slice(0, 3).map((label) => (
            <span
              key={label}
              className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 truncate">
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{task.assignedTo?.name || 'Unassigned'}</span>
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 ${
                isOverdue ? 'text-red-600 font-medium' : ''
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" />
            {task.commentCount || 0}
          </span>
        </div>
      </div>

      {onStatusChange && (
        <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            aria-label={`Change status for ${task.title}`}
            className="w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      )}
    </div>
  );
}
