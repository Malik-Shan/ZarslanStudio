import { and, eq, inArray } from 'drizzle-orm';

import type { DrizzleClient } from '#lib/server/db/types.ts';
import type { Result } from '#lib/server/result.ts';
import type { OrganizationRole } from '#lib/authorization/organization.ts';
import type { TaskRole } from '#lib/zod/db/tasks.ts';
import type { TaskInsert, TaskSelect, TaskAssignmentInsert } from '#lib/server/db/types.ts';

import {
   tasks,
   taskAssignments,
   member,
   team,
} from '#lib/server/db/schema.js';

import { failure, success } from '#lib/server/result.ts';
import { isRole } from '#lib/authorization/organization.ts';

type TaskAssignmentInput = {role: TaskRole} & (
    | {
          memberId: string;
          teamId?: never;
          organizationRole?: never;
      }
    | {
          memberId?: never;
          teamId: string;
          organizationRole?: never;
      }
    | {
          memberId?: never;
          teamId?: never;
          organizationRole: OrganizationRole;
      });

export type CreateTaskInput = Pick<TaskInsert, 'organizationId'|'title'|'description'|'status'|'priority'|'dueDate'> & {
    userId: string,
    assignments?: TaskAssignmentInput[];
}

function handleError<T>(error: unknown): Result<T> {
    console.error('Create task error:', error);

    return failure(
        'INTERNAL_ERROR',
        'Something went wrong while creating the task.',
    );
}

function validateAssignments(assignments: TaskAssignmentInput[]) {
    const memberIds = new Set<string>();
    const teamIds = new Set<string>();
    const organizationRoles = new Set<string>();

    for (const assignment of assignments) {
        if (assignment.memberId) {
            if (memberIds.has(assignment.memberId)) return false;
            memberIds.add(assignment.memberId);
        }

        if (assignment.teamId) {
            if (teamIds.has(assignment.teamId)) return false;
            teamIds.add(assignment.teamId);
        }

        if (assignment.organizationRole) {
            if (!isRole(assignment.organizationRole) || organizationRoles.has(assignment.organizationRole)) {
                return false;
            }

            organizationRoles.add(assignment.organizationRole);
        }
    }

    return true;
}

export async function insertTask(
    db: DrizzleClient,
    input: CreateTaskInput,
): Promise<Result<TaskSelect>> {
    try {
        const assignments = input.assignments ?? [];

        // Prevent duplicate assignment targets.
        if (!validateAssignments(assignments)) {
            return failure(
                'VALIDATION_ERROR',
                'Duplicate or invalid task assignments.',
            );
        }

        const memberIds = assignments.flatMap((a) =>
            a.memberId ? [a.memberId] : [],
        );

        const teamIds = assignments.flatMap((a) =>
            a.teamId ? [a.teamId] : [],
        );

        // Validate that assigned members belong to this organization.
        if (memberIds.length > 0) {
            const validMembers = await db
                .select({ id: member.id })
                .from(member)
                .where(
                    and(
                        eq(member.organizationId, input.organizationId),
                        inArray(member.id, memberIds),
                    ),
                );

            if (validMembers.length !== memberIds.length) {
                return failure(
                    'VALIDATION_ERROR',
                    'One or more assigned members do not belong to this organization.',
                );
            }
        }

        // Validate that assigned teams belong to this organization.
        if (teamIds.length > 0) {
            const validTeams = await db
                .select({ id: team.id })
                .from(team)
                .where(
                    and(
                        eq(team.organizationId, input.organizationId),
                        inArray(team.id, teamIds),
                    ),
                );

            if (validTeams.length !== teamIds.length) {
                return failure(
                    'VALIDATION_ERROR',
                    'One or more assigned teams do not belong to this organization.',
                );
            }
        }

        const creater = await db.query.member.findFirst({
            where: {
                organizationId: input.organizationId,
                userId: input.userId
            },
            columns: {
                id: true
            }
        });

        if(!creater) {
            return failure('FORBIDDEN', "You're not a member of this organization.");
        };

        if(assignments.some((assignment) => assignment.memberId === creater.id)){
            return failure('VALIDATION_ERROR', "The task creater is assigned automatically.")
        };

        const taskId = crypto.randomUUID();

        const taskInsert = db
            .insert(tasks)
            .values({
                id: taskId,
                organizationId: input.organizationId,
                createdBy: input.userId,
                title: input.title,
                description: input.description ?? null,
                status: input.status,
                priority: input.priority,
                dueDate: input.dueDate ?? null,
            })
            .returning();

        const assignmentValues:TaskAssignmentInsert[] = assignments.map((assignment) => ({
            taskId,
            memberId: assignment.memberId ?? null,
            teamId: assignment.teamId ?? null,
            organizationRole: assignment.organizationRole ?? null,
            role: assignment.role,
        }));

        const ownerAssignment:TaskAssignmentInsert = {
            taskId,
            memberId: creater.id,
            role: 'task_owner'
        }

        const assignmentInsert = db
            .insert(taskAssignments)
            .values([ownerAssignment, ...assignmentValues])
            .returning();

        const [createdTasks] = await db.batch([
            taskInsert,
            assignmentInsert,
        ]);

        const createdTask = createdTasks[0];

        if (!createdTask) {
            return failure(
                'INTERNAL_ERROR',
                'The task could not be created.',
            );
        }

        return success(createdTask);
    } catch (error) {
        return handleError(error);
    }
}
