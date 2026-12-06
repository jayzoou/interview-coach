import type { UIMessage } from 'ai';
import { index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

export const messageRole = pgEnum('message_role', ['user', 'assistant']);

export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: text('owner_id').notNull(),
  title: text('title').notNull().default('新会话'),
  revision: integer('revision').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  index('sessions_owner_updated_idx').on(table.ownerId, table.updatedAt),
]);

export const messages = pgTable('messages', {
  sessionId: uuid('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),
  id: text('id').notNull(),
  position: integer('position').notNull(),
  role: messageRole('role').notNull(),
  parts: jsonb('parts').$type<UIMessage['parts']>().notNull(),
  metadata: jsonb('metadata'),
}, table => [
  primaryKey({ columns: [table.sessionId, table.id] }),
  uniqueIndex('messages_session_position_idx').on(table.sessionId, table.position),
]);