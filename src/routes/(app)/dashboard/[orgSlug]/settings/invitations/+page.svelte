<script lang='ts'>
    import { authClient } from "#lib/auth/authClient.ts";
    import { page } from "$app/state";
    import { toast } from "svelte-sonner";

    import { EllipsisVertical, Trash, X, Link} from "@lucide/svelte";

    import { buttonVariants} from "#lib/components/ui/button/index.js";
    import { Skeleton } from "#lib/components/ui/skeleton/index.ts";
    import CopyButton from "#lib/components/global/CopyButton.svelte";
    import * as Table from '#lib/components/ui/table/index.js';
    import * as Dropdown from '#lib/components/ui/dropdown-menu/index.js';

    import type { PageProps } from "./$types";

    let {data}: PageProps = $props();
    let invitations = $derived.deep(await authClient.organization.listInvitations({
         query: {
            organizationId: data.organization.id
         }
      }))
</script>

<svelte:head>
    <title>Settings - Invitations</title>
</svelte:head>

{#snippet SkeletonRow({colspan}:{colspan:number})}
    <Table.Row class='hover:bg-background'>
        <Table.Cell colspan={colspan} >
            <Skeleton class='h-10' />
        </Table.Cell>
    </Table.Row>
{/snippet}

{#snippet ErrorTable({colspan, message}:{colspan:number,message:string})}
    <Table.Row>
        <Table.Cell colspan={colspan}>
            <p class='py-8 rounded-md bg-destructive/20 text-destructive text-center text-wrap'>
                {message}
            </p>
        </Table.Cell>
    </Table.Row>
{/snippet}

<Table.Root>
   <Table.Header>
      <Table.Row>
         <Table.Head>Email</Table.Head>
         <Table.Head>Role</Table.Head>
         <Table.Head>Expires At</Table.Head>
         <Table.Head>Created At</Table.Head>
         <Table.Head>Status</Table.Head>
         <Table.Head></Table.Head>
      </Table.Row>
   </Table.Header>
   <Table.Body>
      <svelte:boundary>

         {#snippet pending()}
            {@render SkeletonRow({colspan:6})}
            {@render SkeletonRow({colspan:6})}
            {@render SkeletonRow({colspan:6})}
         {/snippet}

         {#if invitations.error}
            {@render ErrorTable({colspan:6, message: invitations.error.message!})}
         {:else if invitations.data}
            {#each invitations.data as invitation (invitation.id)}
               <Table.Row class={[invitation.status !== "pending" && "opacity-70"]}>
                  <Table.Cell class='truncate'>{invitation.email}</Table.Cell>
                  <Table.Cell>{invitation.role}</Table.Cell>
                  <Table.Cell>
                     <div class='flex flex-col text-xs'>
                        <span>{new Date(invitation.expiresAt).toLocaleDateString()}</span>
                        <span>{new Date(invitation.expiresAt).toLocaleTimeString()}</span>
                     </div>
                  </Table.Cell>
                  <Table.Cell>
                     <div class='flex flex-col text-xs'>
                        <span>{new Date(invitation.createdAt).toLocaleDateString()}</span>
                        <span>{new Date(invitation.createdAt).toLocaleTimeString()}</span>
                     </div>
                  </Table.Cell>
                  <Table.Cell>{invitation.status}</Table.Cell>
                  <Table.Cell class='text-right'>
                     <Dropdown.Root>

                        <Dropdown.Trigger class={buttonVariants({variant:'ghost', class:"cursor-pointer"})}>
                           <EllipsisVertical />
                        </Dropdown.Trigger>

                        <Dropdown.Content align="end">

                           {#if invitation.status === 'pending'}
                              {let invitation_link = $derived(page.url.origin+'/organization-invitation/'+invitation.id)}
                              <CopyButton type='dropdown' bind:value={invitation_link}>
                                 {#snippet success()}
                                    <Link /> Copied
                                 {/snippet}
                                 <Link />Copy
                              </CopyButton>
                           {/if}
                           <Dropdown.Item disabled class='cursor-pointer'><Trash />Delete</Dropdown.Item>
                           {#if invitation.status === 'pending'}
                              <Dropdown.Item class='cursor-pointer' variant='destructive'
                                 onclick={async() => {
                                    await authClient.organization.cancelInvitation({
                                       invitationId: invitation.id
                                    })
                                    .then((res) => {
                                       const {data,error} = res;
                                       if(error) throw new Error(error.message || "Failed to cancel the invitation.");
                                       toast.success(`${data.email} invitation cancelled successfully.`);
                                    })
                                    .catch((err) => {
                                       toast.error(err.message || "Failed to cancel the invitation.");
                                    })
                                 }}
                              ><X />Cancel</Dropdown.Item>
                           {/if}

                        </Dropdown.Content>
                     </Dropdown.Root>
                  </Table.Cell>
               </Table.Row>
            {/each}
         {/if}
      </svelte:boundary>
   </Table.Body>
</Table.Root>
