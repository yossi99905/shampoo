import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { tasks } from '../tasks.schema';

const baseCreateSchema = createInsertSchema(tasks, {
  title: z
    .string()
    .min(2, { message: 'Title must be at least 2 characters long' }),
});

export const createTaskZodSchema = baseCreateSchema.omit({
  id: true,
  createdAt: true,
});

export type CreateTaskDto = z.infer<typeof createTaskZodSchema>;
