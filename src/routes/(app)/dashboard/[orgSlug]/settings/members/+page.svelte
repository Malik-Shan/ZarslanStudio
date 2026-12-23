<script lang="ts">
   import type { PageProps } from './$types';

   import { fade } from 'svelte/transition';

   import { goto } from '$app/navigation';
   import { resolve } from '$app/paths';
   import { toast } from 'svelte-sonner';
   import { authClient } from '#lib/auth/authClient.ts';
   import { checkOrgPermissions } from '#lib/authorization/organization.ts';
   import { getOrganizationManager } from '#lib/store/organization/manager.svelte.js';
   import { getUserContext } from '#lib/store/user.svelte.ts';

   import * as Table from '#lib/components/ui/table/index.js';
   import * as Avatar from '#lib/components/ui/avatar/index.js';
   import InviteMember from '#lib/components/app/org/InviteMember.svelte';
   import { Button } from '#lib/components/ui/button/index.js';
   import { Skeleton } from '#lib/components/ui/skeleton/index.ts';
   import Spinner from '#lib/components/ui/spinner/spinner.svelte';


   let { data }: PageProps = $props();

   const user = getUserContext();
   const orgManager = getOrganizationManager();

   type Permissions = {
      member_delete: boolean;
      invitation_create: boolean;
   };

   const orgPermissions = $derived.by<Permissions>(() => {
      return {
         member_delete: checkOrgPermissions({
            role: data.member.role,
            permissions: { member: ['delete'] }
         }),
         invitation_create: checkOrgPermissions({
            role: data.member.role,
            permissions: { invitation: ['create'] }
         })
      };
   });

   let remove_member_state = $state<{ removing: boolean }>({
      removing: false
   });

   let leave_org_state = $state<{ leaving: boolean }>({
      leaving: false
   });

   async function removeMember({ memberIdOrEmail, index }: { memberIdOrEmail: string, index:number }) {
      if (!orgManager.activeOrganization || remove_member_state.removing) return;

      remove_member_state.removing = true;

      await authClient.organization
      .removeMember({
         memberIdOrEmail,
         organizationId: orgManager.activeOrganization.id
      })
      .then(async ({ error }) => {
         if (error) throw new Error(error.message ?? 'Failed to remove the member.');
         // TODO: remove the member from the table as well.
         toast.success('Member removed successfully.');
         members.data?.members.splice(index, 1);
      })
      .catch((err) => {
         toast.error(err.message ?? 'Failed to remove the member.');
      })
      .finally(() => {
         remove_member_state.removing = false;
      });
   }

   async function leaveOrg() {
      if (!orgManager.activeOrganization || leave_org_state.leaving) return;

      leave_org_state.leaving = true;

      await authClient.organization
      .leave({ organizationId: orgManager.activeOrganization.id })
      .then(async ({ error }) => {
         if (error) {
            throw new Error(error.message ?? 'Failed to leave the organization.');
         }
         toast.success('Left organization successfully.');
         orgManager.activeOrganization = null;
         await goto(resolve('/(app)/dashboard'), {
            refreshAll: true
         });
      })
      .catch((err) => {
         toast.error(err.message ?? 'Failed to leave the organization.');
      })
      .finally(() => {
         leave_org_state.leaving = false;
      });
   }

   async function loadMembers(){
      return authClient.organization.listMembers({
         query: {
            organizationId: data.organization.id
         }
      })
   }
   let members = $derived.deep(await loadMembers());
</script>

<svelte:head>
   <title>Settings - Members</title>
</svelte:head>

{#snippet SkeletonRow({ colspan }: { colspan: number })}
   <Table.Row class="hover:bg-background">
      <Table.Cell colspan={colspan}>
         <Skeleton class="h-10" />
      </Table.Cell>
   </Table.Row>
{/snippet}

<Table.Root>
   <Table.Header>
      <Table.Row>
         <Table.Head>User</Table.Head>
         <Table.Head>Joined at</Table.Head>
         <Table.Head>Role</Table.Head>
         <Table.Head class="text-right">Action</Table.Head>
      </Table.Row>
   </Table.Header>

   <Table.Body>

      <svelte:boundary>
         {#snippet pending()}
            {@render SkeletonRow({ colspan: 4 })}
            {@render SkeletonRow({ colspan: 4 })}
            {@render SkeletonRow({ colspan: 4 })}
         {/snippet}

         {#if members.error}
            <Table.Row>
               <Table.Cell class='text-center text-destructive text-lg font-bold py-10' colspan={4}>{members.error.message}</Table.Cell>
            </Table.Row>
         {:else if members.data}
            {#each members.data.members as member, index (member.id)}
               <tr in:fade out:fade>
                  <Table.Cell class="flex flex-row items-center gap-2">
                     <Avatar.Root size="lg">
                        <Avatar.Image src={member.user.image} />
                        <Avatar.Fallback>ZS</Avatar.Fallback>
                     </Avatar.Root>
                     <div class="flex flex-col">
                        <span class="truncate">{member.user.name}</span>
                        <span class="truncate text-muted-foreground">{member.user.email}</span>
                     </div>
                  </Table.Cell>

                  <Table.Cell>
                     <div class="flex flex-col text-xs">
                        <span>{new Date(member.createdAt).toLocaleDateString()}</span>
                        <span>{new Date(member.createdAt).toLocaleTimeString()}</span>
                     </div>
                  </Table.Cell>

                  <Table.Cell>{member.role}</Table.Cell>

                  <Table.Cell class="text-right">
                     {#if orgPermissions.member_delete && user.user?.id !== member.userId}
                        <Button
                           variant="destructive"
                           class="cursor-pointer"
                           onclick={() => removeMember({memberIdOrEmail: member.id, index})}
                        >
                           {#if remove_member_state.removing}
                              <Spinner />
                           {:else}
                              Remove
                           {/if}
                        </Button>
                     {:else if user.user?.id === member.userId}
                        {#if member.role === 'owner'}
                           <Button disabled variant="destructive">Leave</Button>
                        {:else}
                           <Button
                              variant="destructive"
                              class="cursor-pointer"
                              onclick={() => leaveOrg()}
                           >
                              {#if leave_org_state.leaving}
                                 <Spinner />
                              {:else}
                                 Leave
                              {/if}
                           </Button>
                        {/if}
                     {/if}
                  </Table.Cell>
               </tr>
            {/each}
         {/if}

      </svelte:boundary>
   </Table.Body>

   <Table.Footer class="bg-background">
      {#if orgPermissions.invitation_create}
         <Table.Row class="hover:bg-background">
            <Table.Cell colspan={4}>
               <InviteMember variant='ghost' class='w-full py-5!' organizationId={data.organization.id} />
            </Table.Cell>
         </Table.Row>
      {/if}
   </Table.Footer>
</Table.Root>
