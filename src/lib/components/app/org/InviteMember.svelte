<script lang='ts'>
   import { Roles, type OrganizationRole } from "#lib/authorization/organization.ts";
   import {SendIcon, Copy} from '@lucide/svelte'

   import { authClient } from "#lib/auth/authClient.ts";
   import { toast } from "svelte-sonner";

   import {Button, buttonVariants, type ButtonSize, type ButtonVariant} from "#lib/components/ui/button/index.js";
   import Spinner from "#lib/components/ui/spinner/spinner.svelte";
   import {Input} from "#lib/components/ui/input/index.js"

   import CopyButton from "#lib/components/global/CopyButton.svelte";
   import * as Dialog from '#lib/components/ui/dialog/index.js';
   import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
   import * as Field from '#lib/components/ui/field/index.js';
   import * as Select from '#lib/components/ui/select/index.js';
   import { page } from "$app/state";

   async function invite(){
      if(invite_user.inviting) return;
      invite_user.inviting = true;
      await authClient.organization.inviteMember({
         email: invite_user.email,
         role: invite_user.role,
         organizationId: organizationId
      })
      .then(({data:InvitationData,error:InvitationError}) => {
         if(InvitationError) throw new Error(InvitationError.message ?? "Failed to invite the user.")
         invite_user.invitation_link = page.url.origin+'/organization-invitation/'+InvitationData.id;
         invite_user.email = "";
         invite_user.role = [];
         invite_user.invitation_dialog_open = false;
         invite_user.success_dialog_open = true;
         toast.success(`${InvitationData.email} invited successfully.`)
      })
      .catch((err) => {
         toast.error(err.message ?? "Something went wrong.");
      })
      .finally(() => {
         invite_user.inviting = false;
      })
   }

   const roles = Roles.map((r) => ({
      value: r,
      label: r
   }))
   let invite_user = $state<{
      email:string, 
      role: OrganizationRole[],
      inviting:boolean,
      invitation_dialog_open: boolean,
      success_dialog_open: boolean,
      invitation_link: string | null
   }>({email:"",role: [],inviting: false, invitation_dialog_open: false, success_dialog_open: false, invitation_link: null});

   let {organizationId, size, variant, class:ClassName}:{organizationId:string,class?:string, size?:ButtonSize, variant?:ButtonVariant} = $props();
</script>

{#if invite_user.invitation_link}
   <AlertDialog.Root bind:open={invite_user.success_dialog_open}>
      <AlertDialog.Content size='sm'>
         <AlertDialog.Header>
            <AlertDialog.Media class='size-12' >
               <SendIcon class='size-6' />
            </AlertDialog.Media>
            <AlertDialog.Title>
               Invitation Link
            </AlertDialog.Title>
            <AlertDialog.Description>
               Copy and share the invitation link to the user.
            </AlertDialog.Description>
         </AlertDialog.Header>
         <AlertDialog.Footer>
            <AlertDialog.Cancel oncancel={() => {
               invite_user.invitation_link = null;
               invite_user.success_dialog_open = false;
            }}>Cancel</AlertDialog.Cancel>
            <AlertDialog.Action>
               {#snippet child({props})}
                  <CopyButton bind:value={invite_user.invitation_link!} {...props}>
                     {#snippet success()}
                        <Copy /> Copied
                     {/snippet}
                     <Copy /> Copy
                  </CopyButton>
               {/snippet}
            </AlertDialog.Action>
         </AlertDialog.Footer>
      </AlertDialog.Content>
   </AlertDialog.Root>
{/if}

<Dialog.Root bind:open={invite_user.invitation_dialog_open}>
   <Dialog.Trigger class={buttonVariants({variant, size, class:ClassName})}>Invite</Dialog.Trigger>
   <Dialog.Content>
      <Dialog.Header>
         <Dialog.Title class='text-xl'>Invite New Member</Dialog.Title>
      </Dialog.Header>
      <Field.Set>
         <Field.Field>
            <Field.Label>Email</Field.Label>
            <Field.Description class='text-xs'>Only use supported emails.</Field.Description>
            <Input type='email' bind:value={invite_user.email} placeholder='johndoe@gmail.com' />
         </Field.Field>
         <Field.Field>
            <Field.Label>Role</Field.Label>
            <Field.Description class='text-xs'>Member is the default role that should always be added.</Field.Description>
            <Select.Root type='multiple' items={roles} bind:value={invite_user.role}>
               <Select.Trigger>
                  <Select.Value placeholder='Select a role'></Select.Value>
               </Select.Trigger>
               <Select.Content>
                  {#each roles as role (role.value)}
                     <Select.Item value={role.value} label={role.label}>{role.label}</Select.Item>
                  {/each}
               </Select.Content>
            </Select.Root>
         </Field.Field>
      </Field.Set>
      <Dialog.Footer>
         <Button
            disabled={invite_user.email.trim().length === 0 || invite_user.role.length === 0 || invite_user.inviting}
            onclick={invite}
         >
            {#if invite_user.inviting}
               <Spinner/> Inviting...
            {:else}
               Invite
            {/if}
         </Button>
      </Dialog.Footer>
   </Dialog.Content>
</Dialog.Root>
