import type { DrizzleClient, TaskSelect } from '#lib/server/db/types.ts';
import type { taskAssignments } from '#lib/server/db/schema.js';

import { sql } from 'drizzle-orm';

export type TaskCursor = Pick<TaskSelect, 'createdAt' | 'id'>;

export interface TaskQueryOptions {
    organizationId: string;
    userId: string;
    limit?: number;
    cursor?: TaskCursor;
}

export interface TaskByIdOptions {
    organizationId: string;
    userId: string;
    taskId: string;
}

function personalTaskWhere({
    organizationId,
    userId,
    cursor,
}: TaskQueryOptions) {
    return {
        AND: [
            { organizationId },
            {
                OR: [
                    {
                        taskAssignments: {
                            OR: [
                                { member: { userId } },
                                { team: { teamMembers: { userId } } },
                                {
                                    RAW: (assignment: typeof taskAssignments) => sql`
                                        EXISTS (
                                            SELECT 1
                                            FROM member AS m
                                            WHERE
                                                m.organization_id = ${organizationId}
                                                AND m.user_id = ${userId}
                                                AND instr(
                                                    ',' || replace(m.role, ' ', '') || ',',
                                                    ',' || ${assignment.organizationRole} || ','
                                                ) > 0
                                        )
                                    `,
                                },
                            ],
                        },
                    },
                ],
            },
            ...(cursor
                ? [
                    {
                        OR: [
                            { createdAt: { lt: cursor.createdAt } },
                            {
                                AND: [
                                    { createdAt: { eq: cursor.createdAt } },
                                    { id: { lt: cursor.id } },
                                ],
                            },
                        ],
                    },
                ]
                : []),
        ],
    };
}

const taskListRelations = {
    user: true,
    taskAssignments: {
        columns: {
            id: true,
            memberId: true,
            teamId: true,
            organizationRole: true,
            role: true
        }
    },
} as const;

const taskDetailRelations = {
    user: true,
    taskAssignments: {
        with: {
            member: {
                with: {user: true}
            },
            team: {
                with: {
                    teamMembers: {
                        with: {user: true}
                    }
                }
            }
        }
    }
} as const;

export function getTasks(
    db: DrizzleClient,
    options: TaskQueryOptions,
) {
    const limit = Math.min(Math.max(options.limit ?? 20, 1), 100);

    return db.query.organization.findFirst({
        where: {
            id: options.organizationId,
        },
        columns: {},
        with: {
            members: {
                columns: {
                    id: true,
                },
                where: {
                    userId: options.userId,
                },
                limit: 1,
            },
            tasks: {
                where: personalTaskWhere(options),
                with: taskListRelations,
                orderBy: {
                    createdAt: 'desc',
                    id: 'desc',
                },
                limit: limit + 1,
            },
        },
    });
}

export function getTaskById(
    db: DrizzleClient,
    options: TaskByIdOptions,
) {
    return db.query.tasks.findFirst({
        where: {
            AND: [
                { id: options.taskId },
                personalTaskWhere({
                    organizationId: options.organizationId,
                    userId: options.userId,
                }),
                {
                    organization: {
                        members: {
                            userId: options.userId,
                        },
                    },
                },
            ],
        },
        with: taskDetailRelations,
    });
}

/** Returns all matching organization tasks as an array (possibly empty). */
export function getManageTasks(
    db: DrizzleClient,
    options: TaskQueryOptions,
) {
    const limit = Math.min(Math.max(options.limit ?? 20, 1), 100);

    return db.query.tasks.findMany({
        where: {
            AND: [
                { organizationId: options.organizationId },
                {
                    organization: {
                        members: {
                            userId: options.userId,
                        },
                    },
                },
                ...(options.cursor
                    ? [
                        {
                            OR: [
                                {
                                    createdAt: {
                                        lt: options.cursor.createdAt,
                                    },
                                },
                                {
                                    AND: [
                                        {
                                            createdAt: {
                                                eq: options.cursor.createdAt,
                                            },
                                        },
                                        {
                                            id: {
                                                lt: options.cursor.id,
                                            },
                                        },
                                    ],
                                },
                            ],
                        },
                    ]
                    : []),
            ],
        },
        with: taskListRelations,
        orderBy: {
            createdAt: 'desc',
            id: 'desc',
        },
        limit: limit + 1,
    });
}
