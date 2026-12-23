import type {TaskStatus, TaskPriority, TaskRole} from '#lib/zod/db/tasks.ts';

import { sql } from 'drizzle-orm';
import { sqliteTable, text, integer, index, uniqueIndex, check } from 'drizzle-orm/sqlite-core';
import { user, organization, member, team } from './auth.schema.ts';
import { enumCheck } from '#lib/server/db/util.ts';

import { TASK_STATUS, TASK_PRIORITY, taskRoleSchema } from '#lib/zod/db/tasks.js';


export const tasks = sqliteTable(
   'tasks',
   {
      id: text('id')
         .primaryKey()
         .$defaultFn(() => crypto.randomUUID()),
      organizationId: text('organization_id')
         .notNull()
         .references(() => organization.id, { onDelete: 'cascade' }),
      title: text('title').notNull(),
      description: text('description'),
      status: text('status', { enum: Object.values(TASK_STATUS) as [TaskStatus,...TaskStatus[]] })
         .notNull()
         .default(TASK_STATUS.todo),
      priority: text('priority', { enum: Object.values(TASK_PRIORITY) as [ TaskPriority, ...TaskPriority[]] })
         .notNull()
         .default(TASK_PRIORITY.medium),
      sortOrder: text('sort_order'),
      createdBy: text('created_by')
         .references(() => user.id, { onDelete: 'set null'}),
      dueDate: integer('due_date', { mode: 'timestamp_ms'}),
      completedAt: integer('completed_at', { mode: 'timestamp_ms' }),
      createdAt: integer('created_at', { mode: 'timestamp_ms' })
         .notNull()
         .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
      updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
         .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
         .$onUpdate(() => new Date())
         .notNull(),
      version: integer('version')
         .notNull()
         .default(1),
   },
   (table) => [
      check(
         'tasks_status_check',
         enumCheck(table.status, Object.values(TASK_STATUS)),
      ),

      check(
         'tasks_priority_check',
         enumCheck(table.priority, Object.values(TASK_PRIORITY)),
      ),
      index('tasks_org_status_idx').on(table.organizationId,table.status),
      index('tasks_org_priority_idx').on(table.organizationId,table.priority),
      index('tasks_org_due_date_idx').on(table.organizationId,table.dueDate),
      index('tasks_createdBy_idx').on(table.organizationId,table.createdBy),
      index('tasks_org_createdAt_id_idx').on(table.organizationId,table.createdAt, table.id),
      uniqueIndex('tasks_id_org_unique').on(table.id,table.organizationId),
]);

export const taskAssignments = sqliteTable(
   'task_assignments',
   {
      id: text('id')
         .primaryKey()
         .$defaultFn(() => crypto.randomUUID()),
      taskId: text('task_id')
         .notNull()
         .references(() => tasks.id, { onDelete: 'cascade' }),
      memberId: text('member_id')
         .references(() => member.id, { onDelete: 'cascade' }),
      teamId: text('team_id')
         .references(() => team.id, { onDelete: 'cascade' }),
      organizationRole: text('organization_role'),
      role: text('role', {enum: taskRoleSchema.options as [TaskRole, ...TaskRole[]]}).notNull(),
      createdAt: integer('created_at', { mode: 'timestamp_ms' })
         .notNull()
         .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
   },
   (table) => [
      check(
         'task_assignment_target_check',
         sql`
         (
         CASE WHEN ${table.memberId} IS NOT NULL THEN 1 ELSE 0 END
         +
         CASE WHEN ${table.teamId} IS NOT NULL THEN 1 ELSE 0 END
         +
         CASE WHEN ${table.organizationRole} IS NOT NULL THEN 1 ELSE 0 END
         ) = 1
         `
      ),
      check('task_assignment_role_check',
         enumCheck(table.role, taskRoleSchema.options)
        ),
      uniqueIndex('task_assignment_member_unique').on(table.taskId, table.memberId)
         .where(sql`${table.memberId} IS NOT NULL`),
      uniqueIndex('task_assignment_team_unique').on(table.taskId, table.teamId)
         .where(sql`${table.teamId} IS NOT NULL`),
      uniqueIndex('task_assignment_role_unique').on(table.taskId, table.organizationRole)
         .where(sql`${table.organizationRole} IS NOT NULL`),
      index('task_assignment_task_idx').on(table.taskId),
      index('task_assignment_member_idx').on(table.memberId),
      index('task_assignment_team_idx').on(table.teamId),
      index('task_assignment_organizationRole_idx').on(table.organizationRole),
   ]
);

export *  from './auth.schema';
