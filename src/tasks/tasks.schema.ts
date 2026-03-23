import { pgTable, uuid, text, boolean, timestamp } from 'drizzle-orm/pg-core';
import { geoJsonPoint } from 'src/database/custom-types';

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  location: geoJsonPoint('location'),
  isCompleted: boolean('is_completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
