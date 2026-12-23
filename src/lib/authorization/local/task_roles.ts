import { createAccessControl } from 'better-auth/plugins/access';

const statement = {
    task: [ 'read', 'update', 'change_status', 'assign', 'delete' ],

    file: [ 'read', 'upload', 'update', 'share', 'delete' ],
} as const;

export const localAc = createAccessControl(statement);

const task_owner = localAc.newRole({
    task: ['read', 'update', 'change_status', 'assign', 'delete'],
});

const task_manager = localAc.newRole({
    task: ['read', 'update', 'change_status', 'assign'],
});

const task_editor = localAc.newRole({
    task: ['read', 'update', 'change_status'],
});

const task_contributor = localAc.newRole({
    task: ['read', 'change_status'],
});

const task_viewer = localAc.newRole({
    task: ['read'],
});

export const task_roles = {
   task_owner,
   task_manager,
   task_editor,
   task_contributor,
   task_viewer
};
