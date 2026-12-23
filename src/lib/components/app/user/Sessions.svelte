<script lang='ts'>
	import type { Session } from "#lib/server/auth/index.ts";

	import { Monitor, Smartphone, Tablet, CircleQuestionMark, EllipsisVertical, MapPin, Calendar } from "@lucide/svelte";

   import { SvelteMap } from "svelte/reactivity";
	import { authClient } from "#lib/auth/authClient.ts";
	import { tick, untrack } from "svelte";
   import { getUserContext, hasUserContext } from "#lib/store/user.svelte.ts";
	import { parseUserAgent } from "#lib";
	import {buttonVariants, Button} from '#lib/components/ui/button/index.js';
   import { toast } from "svelte-sonner";
   import { refreshAll } from "$app/navigation";


   import Spinner from "#lib/components/ui/spinner/spinner.svelte";
	import {Skeleton} from "#lib/components/ui/skeleton/index.js";
	import {Checkbox} from '#lib/components/ui/checkbox/index.js';
	import {Badge} from '#lib/components/ui/badge/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import * as Table from '#lib/components/ui/table/index.js';

   let userContext = getUserContext();

	let listSessionsState = $state<{
		loading:boolean,
		loaded:boolean,
		listSessions: Session[]
	}>({
		loading: true,
		loaded: false,
		listSessions: []
	})

   let selectedSessionQueue = new SvelteMap<string, number>();
   let revokingSessionQueue = new SvelteMap<string, number>();

   let revokeSessionsDialog = $state<boolean>(false);

   const allSelected = $derived<boolean>(selectedSessionQueue.size === listSessionsState.listSessions.length && selectedSessionQueue.size > 0)
   const revokingAllSessions = $derived<boolean>(listSessionsState.listSessions.length === revokingSessionQueue.size);
   const partiallySelected = $derived<boolean>(selectedSessionQueue.size < listSessionsState.listSessions.length && selectedSessionQueue.size > 0)

   async function revokeSession({index, session}:{index:number, session:Session}){
      if(index < 0 || !session.token){
         toast.error("Invalid request.")
         return;
      } 
      if(revokingSessionQueue.has(session.id)){
         toast.info("Session is currently being revoked.")
         return;
      }

      revokingSessionQueue.set(session.id, index);
      authClient.revokeSession({
         token:session.token
      })
         .then(async(res) => {
            if(res.error && !res.data) throw new Error(res.error.message ?? "Failed to revoke the session.");
            listSessionsState.listSessions.splice(index, 1);
            selectedSessionQueue.clear();
            toast.success("Session revoked successfully.")
            await tick();
            if(session.id === userContext.session?.id) refreshAll();
         })
         .catch((err) => {
            toast.error(err.message ?? "Something went wrong.");
         })
         .finally(() => {
            revokingSessionQueue.delete(session.id);
         })
   };

   async function revokeAllSessions(){
      if(selectedSessionQueue.size <= 0) return;

      revokeSessionsDialog = true;

      revokingSessionQueue.clear();

      for(const [key, value] of selectedSessionQueue){
         revokingSessionQueue.set(key,value);
      }

      authClient.revokeSessions()
         .then(async(res) => {
            if(res.error && !res.data) throw new Error(res.error.message ?? "Failed to revoke the sessions.");
            listSessionsState.listSessions = [];
            selectedSessionQueue.clear();
            toast.success("Sessions revoked successfully.")
            await tick();
            refreshAll();
         })
         .catch((err) => {
            toast.error(err.message ?? "Something went wrong.");
         })
         .finally(() => {
            revokingSessionQueue.clear();
         })
   };

	async function loadListSessions(){
		if(listSessionsState.loaded) return;
		authClient.listSessions()
			.then(({data:ListSessionData,error:ListSessionError}) => {
				if(ListSessionError) throw new Error(ListSessionError.message ?? "Failed to get sessions.");
				listSessionsState.listSessions = ListSessionData ?? [];
			})
			.catch((err) => {
				toast.error(err.message ?? "Failed to get sessions.");
			})
			.finally(() => {
				listSessionsState.loading = false;
				listSessionsState.loaded = true;
			})
	}

   function selectAllSessions(checked:boolean){
      if(checked){
         for(let i = 0; i < listSessionsState.listSessions.length; i++){
            selectedSessionQueue.set(listSessionsState.listSessions[i].id, i);
         };
      }else{
         selectedSessionQueue.clear();
      }
   };

   function toggleSessionSelection(id: string,index:number, checked: boolean) {
      if (checked) {
         selectedSessionQueue.set(id,index);
      } else {
         selectedSessionQueue.delete(id);
      }
   }
</script>
<Field.Field orientation='horizontal'>
   <Field.Content>
      <Field.Label class='text-base font-bold'>Sessions</Field.Label>
      <Field.Description>View all your sessions.</Field.Description>
   </Field.Content>
   <Dialog.Root onOpenChange={() => loadListSessions()}>
      <Dialog.Trigger class={buttonVariants({variant: 'link'})}>
         View Sessions
      </Dialog.Trigger>
      <Dialog.Content class='sm:max-w-xl'>
         <Dialog.Header class='gap-1'>
            <Dialog.Title class='text-lg font-semibold'>Sessions</Dialog.Title>
            <Dialog.Description>
               Devices where you're logged in.
            </Dialog.Description>
         </Dialog.Header>
         <Table.Root class='border rounded-md!'>
            <Table.Header>
               <Table.Row>
                  <Table.Head>
                     <div class='flex items-center gap-3'>
                        <Checkbox onCheckedChange={(checked) => {selectAllSessions(checked)}} checked={allSelected} indeterminate={partiallySelected} />Devices
                     </div>
                  </Table.Head>
                  <Table.Head></Table.Head>
                  <Table.Head class='text-right'>
                     {#if selectedSessionQueue.size > 0}
                        {#if allSelected}
                           <AlertDialog.Root bind:open={revokeSessionsDialog} >
                              <AlertDialog.Trigger class={buttonVariants({variant:'destructive', size:'xs', class:'absolute top-2 right-2'})}>Log out all</AlertDialog.Trigger>
                              <AlertDialog.Content size='sm'>
                                 <AlertDialog.Header>
                                    <AlertDialog.Title class='text-base'>Are you sure to revoke all sessions?</AlertDialog.Title>
                                    <AlertDialog.Description class=''>This action is not reversible and all the devices will be logged out.</AlertDialog.Description>
                                 </AlertDialog.Header>
                                 <AlertDialog.Footer>
                                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                                    <AlertDialog.Action variant='destructive' disabled={revokingAllSessions}
                                       onclick={() => revokeAllSessions()}>
                                       {#if revokingAllSessions}
                                          <Spinner />
                                       {/if}
                                       Yes
                                    </AlertDialog.Action>
                                 </AlertDialog.Footer>
                              </AlertDialog.Content>
                           </AlertDialog.Root>
                        {:else}
                           <Button disabled class='absolute top-2 right-2' size='xs' variant='destructive'>
                              Log out ({selectedSessionQueue.size})
                           </Button>
                        {/if}
                     {/if}
                  </Table.Head>
               </Table.Row>
            </Table.Header>
            <Table.Body>
               {#if listSessionsState.loading}
                  <Table.Row>
                     <Table.Cell colspan={3}>
                        <Skeleton class='h-12 rounded-md' />
                     </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                     <Table.Cell colspan={3}>
                        <Skeleton class='h-12 rounded-md' />
                     </Table.Cell>
                  </Table.Row>
                  <Table.Row>
                     <Table.Cell colspan={3}>
                        <Skeleton class='h-12 rounded-md' />
                     </Table.Cell>
                  </Table.Row>
               {:else}
                  {#each listSessionsState.listSessions as session, index (session.id)}
                     {const userAgent = parseUserAgent(untrack(() => session.userAgent))}
                     <Table.Row aria-disabled={revokingSessionQueue.has(session.id)} class={[revokingSessionQueue.has(session.id) && 'opacity-50 select-none pointer-events-none']}>
                        <Table.Cell>
                           <div class='flex items-center gap-3'>
                              <Checkbox
                                 checked={selectedSessionQueue.has(session.id)}
                                 onCheckedChange={(checked) =>
                                    toggleSessionSelection(session.id,index, checked)
                                 }
                              />
                              <div class='flex [&_svg]:size-6 size-10 justify-center items-center rounded-md bg-muted'>
                                 {#if userAgent.type === 'desktop'}
                                    <Monitor />
                                 {:else if userAgent.type === 'mobile'}
                                    <Smartphone />
                                 {:else if userAgent.type === 'tablet'}
                                    <Tablet />
                                 {:else}
                                    <CircleQuestionMark />
                                 {/if}
                              </div>
                              <div class='flex flex-col'>
                                 <span class='font-semibold'>{userAgent.os}</span>
                                 <span class='text-xs text-muted-foreground'>{userAgent.browser}</span>
                              </div>
                           </div>
                        </Table.Cell>
                        <Table.Cell>
                           <div class='flex flex-col gap-1 justify-start'>
                              <span class='flex flex-row gap-1 text-sm font-semibold [&_svg]:size-4'>
                                 <MapPin />{session.ipAddress}
                                 {#if hasUserContext() && session.id === userContext.session?.id}
                                    <Badge class="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">current</Badge>
                                 {/if}
                              </span>
                              {const createdDate = new Date(untrack(() => session.createdAt))}
                              <span class='flex flex-row gap-1 text-xs text-muted-foreground [&_svg]:size-4'>
                                 <Calendar />
                                 {createdDate.toLocaleDateString()} -
                                 {createdDate.toLocaleTimeString()}
                              </span>
                           </div>
                        </Table.Cell>
                        <Table.Cell class='text-right'>
                           <DropdownMenu.Root>
                              <DropdownMenu.Trigger class={buttonVariants({variant:'ghost'})}><EllipsisVertical /></DropdownMenu.Trigger>
                              <DropdownMenu.Content align="end">
                                 <DropdownMenu.Item onclick={() => {revokeSession({index, session})}} disabled={revokingSessionQueue.has(session.id)} variant='destructive'>
                                    {#if revokingSessionQueue.has(session.id)}
                                       <Spinner />
                                    {/if}
                                    Revoke
                                 </DropdownMenu.Item>
                              </DropdownMenu.Content>
                           </DropdownMenu.Root>
                        </Table.Cell>
                     </Table.Row>
                  {/each}
               {/if}
            </Table.Body>
         </Table.Root>
      </Dialog.Content>
   </Dialog.Root>
</Field.Field>
