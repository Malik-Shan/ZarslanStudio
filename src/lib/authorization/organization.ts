import { roles } from '#lib/auth/permissions.ts';
import { authClient } from '#lib/auth/authClient.ts';

export type OrganizationRole = keyof typeof roles;
export type OrganizationPermissions = Parameters<typeof authClient.organization.checkRolePermission>[0]['permissions'];

export const Roles = Object.keys(roles) as Array<OrganizationRole>;

export function isRole(role: string): role is OrganizationRole {
   return role in roles;
};
export function parseRoles(role: string): OrganizationRole[] {
   return role.split(',').map((r) => r.trim()).filter(isRole);
};
export function checkOrgPermissions({role, permissions}:{role:string, permissions:OrganizationPermissions}):boolean{
   const memberRoles = parseRoles(role);
   // let permission:boolean = false;
   // NOTE: return true if one of the checks passes
   return memberRoles.some((r) => (
      authClient.organization.checkRolePermission({
         permissions,
         role: r
      })
   ))
};
