<script lang='ts'>
   import type {LayoutProps} from './$types';
   import type { TabNav as Nav } from '#lib/components/global/TabNav.svelte';
   import { checkOrgPermissions } from "#lib/authorization/organization.ts";

   type Permissions = {
      org_delete: boolean
      org_update: boolean
      member_delete: boolean
      member_update: boolean
      invitation_create: boolean
      invitation_cancel: boolean
   };

   const orgPermissions = $derived.by<Permissions>(():Permissions => {
      return {
         org_delete : checkOrgPermissions({role: data.member.role, permissions: {organization: ['delete']}}),
         org_update : checkOrgPermissions({role: data.member.role , permissions: {organization: ['update']}}),
         member_delete : checkOrgPermissions({role: data.member.role, permissions: {member: ['delete']}}),
         member_update : checkOrgPermissions({role: data.member.role, permissions: {member: ['update']}}),
         invitation_create : checkOrgPermissions({role: data.member.role, permissions: {invitation: ['create']}}),
         invitation_cancel : checkOrgPermissions({role: data.member.role, permissions: {invitation: ['cancel']}}),
      }
   })

   import { resolve } from '$app/paths';

   import TabNav from '#lib/components/global/TabNav.svelte';

   let {children, data}:LayoutProps = $props();

   let nav = $derived.by<Nav>(() => {
      let nav:Nav = [
         {name: 'Organization', path: resolve('/(app)/dashboard/[orgSlug]/settings/organization', {orgSlug: data.organization.slug})},
         {name: 'Customization', path: resolve('/(app)/dashboard/[orgSlug]/settings/customization', {orgSlug: data.organization.slug})},
         {name: 'Members', path: resolve('/(app)/dashboard/[orgSlug]/settings/members', {orgSlug: data.organization.slug})},
      ];
      if(orgPermissions.invitation_cancel) nav.push(
         {name: 'Invitations', path: resolve('/(app)/dashboard/[orgSlug]/settings/invitations',{orgSlug:data.organization.slug})}
      )
      return nav;
   })
</script>

<TabNav {nav} />
{@render children?.()}
