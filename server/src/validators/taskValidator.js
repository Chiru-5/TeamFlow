const { z } = require('zod');

const optionalDate = z
  .union([
    z.string().datetime({ offset: true }),
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    z.literal(''),
    z.null(),
  ])
  .optional()
  .transform((val) => (val ? new Date(val) : null));

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Task title is required' })
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(160, 'Task title cannot exceed 160 characters'),
  description: z
    .string()
    .trim()
    .max(4000, 'Description cannot exceed 4000 characters')
    .optional()
    .default(''),
  project: z
    .string({ required_error: 'Project is required' })
    .regex(objectIdRegex, 'Invalid project ID format'),
  assignedTo: z
    .union([z.string().regex(objectIdRegex, 'Invalid assignee ID format'), z.literal(''), z.null()])
    .optional()
    .transform((val) => (val ? val : null)),
  status: z
    .enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'])
    .optional()
    .default('TODO'),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .optional()
    .default('MEDIUM'),
  dueDate: optionalDate,
  labels: z
    .array(z.string().trim().min(1).max(30))
    .max(10, 'Maximum 10 labels allowed')
    .optional()
    .default([]),
});

const updateTaskSchema = createTaskSchema.omit({ project: true }).partial();

const updateTaskStatusSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'], {
    required_error: 'Status is required',
  }),
});

module.exports = {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
};
