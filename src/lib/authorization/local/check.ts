import {
    localRoles,
    type LocalRole,
   type LocalPermissions
} from './permission.ts';


function checkLocalRolePermission({
   role,
   permissions
}:{
      role: LocalRole,
      permissions: LocalPermissions
   }): boolean {

   const granted = localRoles[role].statements;

   return Object.entries(permissions).every(([resource, actions]) => {
      const grantedActions = granted[resource as keyof typeof granted] as readonly string[] | undefined;

      return actions.every((action) =>
         grantedActions?.includes(action),
      );
   });
}
export function isLocalRole(role: string): role is LocalRole {
   return role in localRoles;
};

export function parseLocalRoles(role: string): LocalRole[] {
   return role.split(',').map((r) => r.trim()).filter(isLocalRole);
};

export function checkLocalPermissions({role, permissions}:{role:string, permissions:LocalPermissions}):boolean{
   const memberRoles = parseLocalRoles(role);
   return memberRoles.some((r) => (
      checkLocalRolePermission({
         permissions,
         role: r
      })
   ))
};
