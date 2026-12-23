import { getRequestEvent, query, command } from '$app/server';

import {
    getTasks as getTasksQuery,
    getTaskById as getTaskByIdQuery,
    getManageTasks as getManageTasksQuery,
    insertTask,
} from '#lib/server/db/queries/tasks/index.js';

import { failure, success } from '#lib/server/result.ts';
import { getTasksSchema, getTaskByIdSchema, createTaskSchema } from '#lib/zod/db/tasks.ts';

export const getTasks = query(
    getTasksSchema,
    async ({ organizationId, limit, cursor }) => {
        const { locals } = getRequestEvent();
        if (!locals.user || !locals.session) {
            return failure('UNAUTHENTICATED', 'You must be logged in.');
        }
        const pageSize = limit ?? 20;

        return getTasksQuery(locals.db, {
            organizationId,
            userId: locals.user.id,
            limit: pageSize,
            cursor,
        })
            .then((organization) => {
                if (!organization) {
                    return failure('NOT_FOUND', "User is not a member of the organization.");
                }
                if (organization.members.length === 0) {
                    return failure(
                        'FORBIDDEN',
                        'You are not a member of this organization.',
                    );
                }
                const hasMore = organization.tasks.length > pageSize;
                const tasks = organization.tasks.slice(0, pageSize);
                const lastTask = tasks.at(-1);
                return success({
                    tasks,
                    pagination: {
                        hasMore,
                        nextCursor: hasMore && lastTask ? {
                            createdAt: lastTask.createdAt,
                            id: lastTask.id
                        } : null
                    }
                });
            })
            .catch((err) => {
                console.error('Get personal tasks error:', err);
                return failure('INTERNAL_ERROR', err.message ?? 'Something went wrong while retrieving tasks.');
            });
    },
);

export const getTaskById = query(
    getTaskByIdSchema,
    async ({ organizationId, taskId }) => {
        const { locals } = getRequestEvent();
        if (!locals.user || !locals.session) {
            return failure('UNAUTHENTICATED', 'You must be logged in.');
        }
        return getTaskByIdQuery(locals.db, {
            organizationId,
            userId: locals.user.id,
            taskId,
        })
            .then((task) => {
                if (!task) {
                    return failure('NOT_FOUND', "User doesn't have access of this task.");
                }

                return success(task);
            })
            .catch((err) => {
                console.error('Get task by ID error:', err);
                return failure('INTERNAL_ERROR', err.message ?? 'Something went wrong while retrieving the task.');
            });
    }
);

export const getManageTasks = query(
    getTasksSchema,
    async ({ organizationId, limit, cursor }) => {
        const { locals, request } = getRequestEvent();
        const {user, session} = locals;
        if (!user || !session) return failure('UNAUTHENTICATED', 'You must be logged in.');

        return locals.auth.api.hasPermission({
            headers: request.headers,
            body: {
                organizationId: organizationId,
                permissions: {
                    task: ["update"]
                }
            }
        })
            .then(async(permission) => {
                console.log(permission);
                if (!permission.success) {
                    return failure(
                        'FORBIDDEN',
                        'You do not have permission to manage organization tasks.',
                    );
                }
                const pageSize = limit ?? 20;
                return getManageTasksQuery(locals.db, {
                    organizationId,
                    userId: user.id,
                    limit: pageSize,
                    cursor,
                })
                    .then((tasks) => {
                        if(!tasks) return failure('INTERNAL_ERROR', "Something went wrong while retrieving tasks.")
                        const hasMore = tasks.length > pageSize;
                        const items = tasks.slice(0, pageSize);
                        const lastTask = tasks.at(-1);
                        return success({
                            tasks:items,
                            pagination: {
                                hasMore,
                                nextCursor: hasMore && lastTask ? {
                                    createdAt: lastTask.createdAt,
                                    id: lastTask.id
                                } : null
                            }
                        });
                    })
                .catch((err) => {
                        console.error('Get manage tasks error Internal:', err);
                        return failure('INTERNAL_ERROR', err.message ?? 'Something went wrong while retrieving tasks.');
                    })

            })
            .catch((err) => {
                console.error('Get manage tasks error:', err);
                return failure('INTERNAL_ERROR', err.message ?? 'Something went wrong while checking udpate permission.');
            })

    },
);

export const createTask = command(
    createTaskSchema,
    async (input): ReturnType<typeof insertTask> => {
        const { locals, request } = getRequestEvent();
        const {user, session} = locals;
        if (!user || !session) {
            return failure('UNAUTHENTICATED', 'You must be logged in.');
        }
        return locals.auth.api.hasPermission({
            headers: request.headers,
            body: {
                organizationId: input.organizationId,
                permissions: {
                    task: ['create']
                }
            }
        })
            .then(async(permission) => {
                console.log(permission);
                if (!permission.success) {
                    return failure(
                        'FORBIDDEN',
                        'You do not have permission to create tasks.',
                    );
                }
                return await insertTask(locals.db, {
                    ...input,
                    userId: user.id
                })
            })
            .catch((err) => {
                console.error('Create task remote error:', err);
                return failure('INTERNAL_ERROR', 'Something went wrong while checking create permission.');
            })
    },
);
