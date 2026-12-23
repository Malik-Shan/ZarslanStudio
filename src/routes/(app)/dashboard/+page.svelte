<svelte:head>
	<title>Dashboard</title>
</svelte:head>
<script lang='ts'>
	import * as Empty from "#lib/components/ui/empty/index.js";
	import { BuildingComplexPlusIcon, Plus, UserRoundPlusIcon } from '@lucide/svelte';
	import { Button } from "#lib/components/ui/button/index.js";
	import { getOrgCreationFormStatus } from '#lib/store/org-creation-form.svelte.ts'

	let formstatus = getOrgCreationFormStatus();
</script>

<div class='h-full flex justify-center items-center'>

	<Empty.Root class="border border-dashed max-w-4xl">
		<Empty.Header>
			<Empty.Media variant="icon">
				<BuildingComplexPlusIcon />
			</Empty.Media>
			<Empty.Title>No Organization Available</Empty.Title>
			<Empty.Description>
				Create or join an organization.
			</Empty.Description>
		</Empty.Header>
		<Empty.Content class='flex-row justify-center gap-2'>
			<Button variant="outline" class='cursor-pointer' disabled><UserRoundPlusIcon /> Join</Button>
			<Button variant='secondary' class='cursor-pointer'
				onclick={() => {
					formstatus.open();
				}}
			><Plus />Create</Button>
		</Empty.Content>
	</Empty.Root>
	<!-- <Button class='cursor-pointer border-dashed border-2  p-15 w-auto h-auto text-xl gap-3 text-muted-foreground [&_svg]:h-7! [&_svg]:w-7!'  -->
	<!-- 	onclick={() => { -->
	<!-- 		formstatus.open(); -->
	<!-- 	}} variant="outline" -->
	<!-- > -->
	<!-- 	<BuildingComplexPlusIcon/>	 -->
	<!-- 	<span>Create Org</span> -->
	<!-- </Button> -->
</div>
