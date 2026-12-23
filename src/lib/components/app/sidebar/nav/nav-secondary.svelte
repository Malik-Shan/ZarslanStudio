<script lang="ts">
	import type { NavData } from "#lib/components/app/sidebar/nav/data.js";
	import { CircleQuestionMark, SearchIcon } from "@lucide/svelte";

	import * as Sidebar from "#lib/components/ui/sidebar/index.js";
	import { resolve } from "$app/paths";
    // import type { ResolvedPathname } from "$app/types";

	let navigation = $derived<Record<string, NavData>>({
		help:{
			title: "Get Help",
			url: resolve("/"),
			icon: CircleQuestionMark,
		},
		search:{
			title: "Search",
			url: resolve("/"),
			icon: SearchIcon,
		},
	});
</script>

<Sidebar.Menu>
	{#each Object.values(navigation) as  nav (nav.title)}
		<Sidebar.MenuItem>
			<Sidebar.MenuButton >
				{#snippet child({ props })}
					<a href={nav.url} {...props}>
						<nav.icon />
						<span>{nav.title}</span>
					</a>
				{/snippet}
			</Sidebar.MenuButton>
		</Sidebar.MenuItem>
	{/each}
</Sidebar.Menu>
