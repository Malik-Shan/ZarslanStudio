<script lang='ts'>
	import type { Snippet } from 'svelte';

	type data = {
		loading?: boolean,
		showSpinner?: boolean,
		title?: string,
		description?: string,
		confirmationValue?:string | null,
		confirmationAlert: {
			title: string,
			description: string
		} | null | undefined,
		children?: Snippet,
		actionTitle?:string,
		action?: () => Promise<void>,
		disabled: boolean | null | undefined
	}

	import * as Card from '#lib/components/ui/card/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import {Button, buttonVariants} from '#lib/components/ui/button/index.js';
	import {Input} from '#lib/components/ui/input/index.js';
	import { Trash } from '@lucide/svelte';
	import Spinner from '#lib/components/ui/spinner/spinner.svelte';

	let alertDialogOpen = $state(false);
	let confirmationValueInput = $state("");

	let {loading = $bindable(false), showSpinner = false, title, description, 
		actionTitle, action, disabled, 
		confirmationValue = $bindable(null), confirmationAlert, 
		children, ...props} : data = $props();
</script>

<Card.Root class='ring-1 ring-destructive/40 bg-destructive/10 border-destructive' {...props}>
	{#if title || description}
		<Card.Header>
			{#if title}
				<Card.Title class='font-bold text-lg'>{title}</Card.Title>
			{/if}
			{#if description}
				<Card.Description class='text-muted-foreground'>{description}</Card.Description>
			{/if}
		</Card.Header>
	{/if}
	{#if children}
		<Card.Content>
			{@render children()}
		</Card.Content>
	{/if}
	<Card.Footer>
		{#if confirmationAlert}
			<AlertDialog.Root bind:open={alertDialogOpen}>
				<AlertDialog.Trigger class={buttonVariants({variant:'destructive'})}>
					{#if actionTitle}
						{actionTitle}
					{:else}
						Button
					{/if}
				</AlertDialog.Trigger>
				<AlertDialog.Content class='sm:max-w-2xl!'>
					{#if confirmationAlert}
						<AlertDialog.Header>
							<AlertDialog.Title class='text-xl font-bold'>
								{confirmationAlert.title}
							</AlertDialog.Title>
							<AlertDialog.Description>
								{confirmationAlert.description}
							</AlertDialog.Description>
						</AlertDialog.Header>
					{/if}
					<form id='danger-zone-action-form' onsubmit={(e) => {
						e.preventDefault();
						if(!action) return;
						action()
					}}>
						<Field.Field>
							<Field.Description>Type <span class='font-bold'>{confirmationValue}</span> to confirm.</Field.Description>
							<Input required type='text' bind:value={confirmationValueInput} />
						</Field.Field>
					</form>
					<AlertDialog.Footer>
						<AlertDialog.Cancel class={buttonVariants({variant:"outline"})}>Cancel</AlertDialog.Cancel>
						<Button type='submit' form='danger-zone-action-form' disabled={confirmationValue !== confirmationValueInput} 
							class='cursor-pointer' variant="destructive">
							{#if loading}
								<Spinner />
							{:else}
								<Trash />
							{/if}
							Confirm
						</Button>
					</AlertDialog.Footer>
				</AlertDialog.Content>
			</AlertDialog.Root>
		{:else}
			<Button  onclick={action} {disabled} class='cursor-pointer' variant="destructive">
				{#if showSpinner}
					{#if loading}
						<Spinner />
					{/if}
				{/if}
				{#if actionTitle}
					{actionTitle}
				{:else}
					Button
				{/if}
			</Button>
		{/if}
	</Card.Footer>
</Card.Root>

