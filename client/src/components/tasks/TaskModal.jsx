import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';

const taskSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(160),
  description: z.string().trim().max(4000).optional().default(''),
  assignedTo: z.string().optional().default(''),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  dueDate: z.string().optional().default(''),
  labelsText: z.string().optional().default(''),
});

const toInputDate = (iso) => (iso ? new Date(iso).toISOString().split('T')[0] : '');

export function TaskModal({
  isOpen,
  onClose,
  onSave,
  projectId,
  members = [],
  initialTask = null,
}) {
  const [serverError, setServerError] = useState('');
  const isEditing = Boolean(initialTask);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      assignedTo: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: '',
      labelsText: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      setServerError('');
      reset({
        title: initialTask?.title || '',
        description: initialTask?.description || '',
        assignedTo: initialTask?.assignedTo?._id || initialTask?.assignedTo || '',
        status: initialTask?.status || 'TODO',
        priority: initialTask?.priority || 'MEDIUM',
        dueDate: toInputDate(initialTask?.dueDate),
        labelsText: (initialTask?.labels || []).join(', '),
      });
    }
  }, [isOpen, initialTask, reset]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const labels = values.labelsText
        ? values.labelsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 10)
        : [];

      const payload = {
        title: values.title,
        description: values.description,
        assignedTo: values.assignedTo || null,
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate || null,
        labels,
        ...(isEditing ? {} : { project: projectId }),
      };

      await onSave(payload);
      onClose();
    } catch (err) {
      setServerError(err.message || 'Failed to save task');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Edit Task' : 'Create New Task'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert type="error" message={serverError} />

        <Input
          label="Task title"
          placeholder="e.g. Implement OAuth middleware"
          error={errors.title?.message}
          {...register('title')}
        />

        <div>
          <label
            htmlFor="task-desc"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Description
          </label>
          <textarea
            id="task-desc"
            rows={3}
            placeholder="Acceptance criteria and implementation notes..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            {...register('description')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="task-assignee"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Assign to
            </label>
            <select
              id="task-assignee"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              {...register('assignedTo')}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.role})
                </option>
              ))}
            </select>
          </div>

          <Input label="Due date" type="date" {...register('dueDate')} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="task-priority"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Priority
            </label>
            <select
              id="task-priority"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              {...register('priority')}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="task-status"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Status
            </label>
            <select
              id="task-status"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              {...register('status')}
            >
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        <Input
          label="Labels (comma-separated)"
          placeholder="frontend, api, bug"
          {...register('labelsText')}
        />

        <div className="pt-2 flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
