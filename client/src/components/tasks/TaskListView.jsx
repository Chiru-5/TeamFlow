import React from 'react';
import { Calendar, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { Badge } from '../common/Badge';

export function TaskListView({
  tasks,
  onSelect,
  onStatusChange,
  onEdit,
  onDelete,
  canManage = false,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Task</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Assignee</th>
              <th className="py-3 px-4">Due Date</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const isOverdue =
                task.dueDate &&
                task.status !== 'COMPLETED' &&
                new Date(task.dueDate) < new Date();
              return (
                <tr
                  key={task._id}
                  onClick={() => onSelect?.(task)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{task.title}</div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                      {task.project?.name && <span>{task.project.name}</span>}
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {task.commentCount || 0}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange(task._id, e.target.value)}
                      aria-label={`Status for ${task.title}`}
                      className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="IN_REVIEW">In Review</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <Badge value={task.priority} />
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {task.assignedTo?.name || 'Unassigned'}
                  </td>
                  <td className="py-3 px-4">
                    {task.dueDate ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs ${
                          isOverdue ? 'text-red-600 font-medium' : 'text-slate-600'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td
                    className="py-3 px-4 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {canManage && (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit?.(task)}
                          aria-label={`Edit ${task.title}`}
                          className="p-1.5 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete?.(task)}
                          aria-label={`Delete ${task.title}`}
                          className="p-1.5 rounded text-slate-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
