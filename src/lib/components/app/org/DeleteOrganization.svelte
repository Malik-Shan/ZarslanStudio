<script lang='ts'>

   import { authClient } from "#lib/auth/authClient.ts";
   import { getOrganizationManager } from '#lib/store/organization/manager.svelte.js';
   import { checkOrgPermissions } from "#lib/authorization/organization.ts";
   import { resolve } from "$app/paths";
   import {goto} from '$app/navigation';
   import { toast } from "svelte-sonner";

   import Spinner from "#lib/components/ui/spinner/spinner.svelte";
   import CustomizedCard from "#lib/components/global/CustomizedCard.svelte";
   import { Trash} from "@lucide/svelte";
   import {Button, buttonVariants} from "#lib/components/ui/button/index.js";

   import * as Card from '#lib/components/ui/card/index.js';
   import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';

   const orgManager = getOrganizationManager();

   let deleting_org_state = $state<{
      deleting:boolean,
      alertDialogOpen:boolean
   }>({
      deleting: false,
      alertDialogOpen:false
   })

   async function deleteOrg(){

      if(!orgManager.activeOrganization) return;

      deleting_org_state.deleting = true;

      await authClient.organization.delete({organizationId: orgManager.activeOrganization.id})
      .then(async (res) => {
         if(res.error){
            throw new Error(res.error.message ?? "Failed to delete organization.")
         }
         toast.success("Organization deleted successfully");
         deleting_org_state.alertDialogOpen = false;
         orgManager.activeOrganization = null;
         goto(resolve('/(app)/dashboard'), {
            refreshAll: true
         });

      })
      .catch((err) => {
         toast.error(err?.message || "Failed to delete organization.")
      })
      .finally(() => {
         deleting_org_state.deleting = false
      })

   }

   let {role}:{role:string} = $props();
    const orgPermissions = $derived.by<Record<string, boolean>>(():Record<string, boolean> => {
        return {
            org_delete : checkOrgPermissions({role: role, permissions: {organization: ['delete']}}),
        }
    })
</script>

<CustomizedCard title='Danger Zone' description="Permanentaly delete the organization & all it's assets.">
   <Card.Footer>
      <AlertDialog.Root>
         <AlertDialog.Trigger disabled={!orgPermissions.org_delete} class={buttonVariants({variant:'destructive', class:'cursor-pointer'})}>
            Delete Organization
         </AlertDialog.Trigger>
         <AlertDialog.Content class='sm:max-w-xl!'>
            <AlertDialog.Header>
               <AlertDialog.Title class='text-xl font-bold'>
                  Delete the organization?
               </AlertDialog.Title>
               <AlertDialog.Description>
                  This action can not be undone. It will permanentaly delete the 
                  <span class='font-bold'>"{orgManager.activeOrganization?.name}"</span> organization or any assets linked to this.
               </AlertDialog.Description>
            </AlertDialog.Header>
            <AlertDialog.Footer>
               <AlertDialog.Cancel class={buttonVariants({variant:"outline"})}>Cancel</AlertDialog.Cancel>
               <Button onclick={deleteOrg}
                  class='cursor-pointer' variant="destructive">
                  {#if deleting_org_state.deleting}
                     <Spinner />
                  {:else}
                     <Trash />
                  {/if}
                  Confirm
               </Button>
            </AlertDialog.Footer>
         </AlertDialog.Content>
      </AlertDialog.Root>
   </Card.Footer>
</CustomizedCard>
