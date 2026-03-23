import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { tasks } from '../tasks.schema';

const geoJsonPointSchema = z.object({
  type: z.literal('Point', {
    message: 'Type must be exactly "Point"',
  }),
  coordinates: z.tuple([
    z.number().min(-180).max(180),
    z.number().min(-90).max(90),
  ]),
});

const baseCreateSchema = createInsertSchema(tasks, {
  title: z
    .string()
    .min(2, { message: 'Title must be at least 2 characters long' }),

  location: geoJsonPointSchema.optional(),
});

export const createTaskZodSchema = baseCreateSchema.omit({
  id: true,
  createdAt: true,
});

export type CreateTaskDto = z.infer<typeof createTaskZodSchema>;
