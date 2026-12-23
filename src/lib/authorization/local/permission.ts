import { createAccessControl } from 'better-auth/plugins/access';
import { task_roles } from './task_roles';

const statement = {
    task: [ 'read', 'update', 'change_status', 'assign', 'delete' ],

    file: [ 'read', 'upload', 'update', 'share', 'delete' ],
} as const;

export const localAc = createAccessControl(statement);

const fileOwner = localAc.newRole({
    file: ['read', 'upload', 'update', 'share', 'delete'],
});

const fileEditor = localAc.newRole({
    file: ['read', 'upload', 'update', 'share'],
});

const fileViewer = localAc.newRole({
    file: ['read'],
});

export const localRoles = {
    file_owner: fileOwner,
    file_editor: fileEditor,
    file_viewer: fileViewer,
    ...task_roles
} as const;

export type LocalRole = keyof typeof localRoles;

export type LocalPermissions = {
    [Resource in keyof typeof statement]?: readonly (
    typeof statement[Resource][number]
)[]
}
