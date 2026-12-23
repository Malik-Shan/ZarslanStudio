<script lang='ts'>
	import { authClient } from "#lib/auth/authClient.ts";

	import * as Table from '#lib/components/ui/table/index.js';
	import {Button} from '#lib/components/ui/button/index.js';
	import Skeleton from "#lib/components/ui/skeleton/skeleton.svelte";
    import { toast } from "svelte-sonner";
</script>

<svelte:head>
	<title>User - Invitations</title>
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
            <div class='py-8 rounded-md bg-destructive/20 text-destructive text-center text-wrap'>
                {message}
            </div>
        </Table.Cell>
    </Table.Row>
{/snippet}

<section class='grid gap-4'>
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
			{#await authClient.organization.listUserInvitations()}
				{@render SkeletonRow({colspan:6})}
				{@render SkeletonRow({colspan:6})}
				{@render SkeletonRow({colspan:6})}
				{:then {data:Invitations,error}} 
				{#if error}
					{@render ErrorTable({colspan:6, message: error.message!})}
				{/if}
				{#each Invitations?.reverse() as invitation (invitation.id)}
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
							<Button variant='outline'
								onclick={async() => {
									await authClient.organization.acceptInvitation({
										invitationId: invitation.id
									})
									.then(({error:InvitationAcceptError}) => {
										if(InvitationAcceptError) throw new Error(InvitationAcceptError.message ?? "Failed to accept the invitation.")
										toast.success("Accepted the invitation.");
									})
									.catch((err) => {
										toast.error(err.message ?? "Something went wrong.");
									})
								}}
							>Accept</Button>
							<Button variant='destructive'
								onclick={async() => {
									await authClient.organization.rejectInvitation({
										invitationId: invitation.id
									})
									.then(({error:InvitationRejError}) => {
										if(InvitationRejError) throw new Error(InvitationRejError.message ?? "Failed to reject the invitation.")
										toast.success("Rejected the invitation.");
									})
									.catch((err) => {
										toast.error(err.message ?? "Something went wrong.");
									})
								}}
							>Reject</Button>
						</Table.Cell>
					</Table.Row>
				{/each}
			{/await}
		</Table.Body>
	</Table.Root>

	<!-- <div class='bg-muted/60 p-4 py-8 rounded-md text-muted-foreground text-center font-bold text-3xl'>Coming Soon</div> -->
</section>
