import { z } from 'zod';
import { createTaskZodSchema } from './create-task.dto';

export const updateTaskZodSchema = createTaskZodSchema.partial();

export type UpdateTaskDto = z.infer<typeof updateTaskZodSchema>;
