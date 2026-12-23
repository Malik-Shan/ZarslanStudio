import type { OrganizationRole } from '#lib/authorization/organization.ts';

import { z } from 'zod';
import { task_roles } from '#lib/authorization/local/task_roles.ts';
import { isRole } from '#lib/authorization/organization.ts';

export const TaskStatusEnum = z.enum([
    'todo',
    'in_progress',
    'in_review',
    'completed',
    'cancelled',
]);

export const TaskPriorityEnum = z.enum([
    'low',
    'medium',
    'high',
    'urgent',
]);

export const taskRoleSchema = z.enum(
    Object.keys(task_roles) as [
        keyof typeof task_roles,
        ...(keyof typeof task_roles)[]
    ]
);

export type TaskRole = z.infer<typeof taskRoleSchema>;

export type TaskStatus = z.infer<typeof TaskStatusEnum>;
export type TaskPriority = z.infer<typeof TaskPriorityEnum>;

export const TASK_STATUS = TaskStatusEnum.enum;
export const TASK_PRIORITY = TaskPriorityEnum.enum;


export const cursorSchema = z.object({
    createdAt: z.date(),
    id: z.string(),
});

export const getTasksSchema = z.object({
    organizationId: z.string().min(1),
    limit: z.number().int().min(1).max(100).optional(),
    cursor: cursorSchema.optional(),
});

export const getTaskByIdSchema = z.object({
    organizationId: z.string().min(1),
    taskId: z.string().min(1),
});

const taskAssignmentSchema = z.union([
    z.object({
        memberId: z.string().min(1),
        role: taskRoleSchema
    }).strict(),
    z.object({
        teamId: z.string().min(1),
        role: taskRoleSchema
    }).strict(),
    z.object({
        organizationRole: z.custom<OrganizationRole>(
            (value): value is OrganizationRole =>
                typeof value === 'string' && isRole(value)
        ),
        role: taskRoleSchema
    }).strict()
])

export const createTaskSchema = z.object({
    organizationId: z.string().min(1),
    title: z.string().trim().min(1).max(200),
    description: z.string().max(1000).nullable().optional(),
    status: TaskStatusEnum.optional(),
    priority: TaskPriorityEnum.optional(),
    dueDate: z.coerce.date().nullable().optional(),
    assignments: z.array(taskAssignmentSchema).optional(),
});
