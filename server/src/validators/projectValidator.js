const { z } = require('zod');

const optionalDate = z
  .union([z.string().datetime({ offset: true }), z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal(''), z.null()])
  .optional()
  .transform((val) => (val ? new Date(val) : undefined));

const createProjectSchema = z.object({
  name: z
    .string({ required_error: 'Project name is required' })
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(120, 'Project name cannot exceed 120 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .default(''),
  status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED']).optional().default('ACTIVE'),
  startDate: optionalDate,
  deadline: optionalDate,
});

const updateProjectSchema = createProjectSchema.partial();

const addMemberSchema = z.object({
  userId: z
    .string({ required_error: 'User ID is required' })
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID format'),
});

module.exports = { createProjectSchema, updateProjectSchema, addMemberSchema };
