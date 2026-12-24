import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Alert } from '../common/Alert';

const projectSchema = z.object({
  name: z.string().trim().min(2, 'Project name must be at least 2 characters').max(120),
  description: z.string().trim().max(2000, 'Max 2000 characters').optional().default(''),
  status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED']).default('ACTIVE'),
  startDate: z.string().optional().default(''),
  deadline: z.string().optional().default(''),
});

const toInputDate = (iso) => (iso ? new Date(iso).toISOString().split('T')[0] : '');

export function ProjectModal({ isOpen, onClose, onSave, initialProject = null }) {
  const [serverError, setServerError] = useState('');
  const isEditing = Boolean(initialProject);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      description: '',
      status: 'ACTIVE',
      startDate: '',
      deadline: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      setServerError('');
      reset({
        name: initialProject?.name || '',
        description: initialProject?.description || '',
        status: initialProject?.status || 'ACTIVE',
        startDate: toInputDate(initialProject?.startDate),
        deadline: toInputDate(initialProject?.deadline),
      });
    }
  }, [isOpen, initialProject, reset]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await onSave({
        ...values,
        startDate: values.startDate || undefined,
        deadline: values.deadline || undefined,
      });
      onClose();
    } catch (err) {
      setServerError(err.message || 'Failed to save project');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Project' : 'Create New Project'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Alert type="error" message={serverError} />

        <Input
          label="Project name"
          placeholder="e.g. Mobile App V2"
          error={errors.name?.message}
          {...register('name')}
        />

        <div>
          <label
            htmlFor="project-desc"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Description
          </label>
          <textarea
            id="project-desc"
            rows={3}
            placeholder="Brief scope and goals..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="project-status"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Status
            </label>
            <select
              id="project-status"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              {...register('status')}
            >
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <Input label="Start date" type="date" {...register('startDate')} />
          <Input label="Deadline" type="date" {...register('deadline')} />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
