<script lang='ts'>
	import * as Field from '#lib/components/ui/field/index.js';
	import UserSessions from '#lib/components/app/user/Sessions.svelte';
</script>

<svelte:head>
	<title>User - Setting</title>
</svelte:head>

<section class=' grid gap-4'>
	<div class='bg-muted/60 p-4 py-8 rounded-md text-muted-foreground text-center font-bold text-3xl'>Coming Soon</div>
	<Field.Set>
		<Field.Legend class='text-2xl! font-bold'>Security</Field.Legend>
		<UserSessions />
	</Field.Set>
</section>
