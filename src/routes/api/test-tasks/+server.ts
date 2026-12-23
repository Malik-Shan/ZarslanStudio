import { json, type RequestHandler } from '@sveltejs/kit';
import { getTasks } from '#lib/server/db/queries/tasks/select.ts';

export const GET: RequestHandler = async ({ locals, url }) => {
    if (!locals.user || !locals.session) {
        return json(
            { error: 'Unauthenticated' },
            { status: 401 }
        );
    }

    const organizationId = url.searchParams.get('organizationId');

    if (!organizationId) {
        return json(
            { error: 'organizationId is required' },
            { status: 400 }
        );
    }

    const result = await getTasks(locals.db, {
        organizationId,
        userId: locals.user.id,
        limit: 10,
    });

    if (result.error) {
        return json(result, { status: 400 });
    }

    return json(result);
};
