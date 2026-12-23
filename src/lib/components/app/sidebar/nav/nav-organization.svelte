<script lang="ts">
	import type { NavData } from "./data";

	import { getOrganizationManager, hasOrganizationManager } from "#lib/store/organization/manager.svelte.ts";
	import { page } from "$app/state";
	import { resolve } from "$app/paths";

	import { SettingsIcon, HouseIcon } from "@lucide/svelte";
	import DotsIcon from "@tabler/icons-svelte/icons/dots";
	import FolderIcon from "@tabler/icons-svelte/icons/folder";
	import Share3Icon from "@tabler/icons-svelte/icons/share-3";
	import TrashIcon from "@tabler/icons-svelte/icons/trash";

	import * as DropdownMenu from "#lib/components/ui/dropdown-menu/index.js";
	import * as Sidebar from "#lib/components/ui/sidebar/index.js";

	const sidebar = Sidebar.useSidebar();
	const orgManager = getOrganizationManager();
	const hasOrgManager = hasOrganizationManager();

	const navigation = $derived.by<NavData[]>(() => {
		if(!orgManager.activeOrganization) return [];
		return [
			{
				title: "Home",
				icon: HouseIcon,
				url: resolve('/(app)/dashboard/[orgSlug]',{
					orgSlug: orgManager.activeOrganization.slug
				}),
				isActive: page.url.pathname === resolve('/(app)/dashboard/[orgSlug]',{
					orgSlug: orgManager.activeOrganization.slug
				})
			},
			{
				title:'Settings',
				icon: SettingsIcon,
				url: resolve('/(app)/dashboard/[orgSlug]/settings/organization',{
					orgSlug: orgManager.activeOrganization.slug
				}),
				isActive: page.url.pathname === resolve('/(app)/dashboard/[orgSlug]/settings/organization',{
					orgSlug: orgManager.activeOrganization.slug
				})
			}
		];
	})
</script>

{#if hasOrgManager && orgManager.activeOrganization}
	<Sidebar.Group class="group-data-[collapsible=icon]:hidden">
		<Sidebar.GroupLabel>Organization</Sidebar.GroupLabel>
		<Sidebar.Menu>
			{#each navigation as nav (nav.title)}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton isActive={nav.isActive}>
						{#snippet child({ props })}
							<a {...props} href={nav.url}>
								<nav.icon />
								<span>{nav.title}</span>
							</a>
						{/snippet}
					</Sidebar.MenuButton>
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props })}
								<Sidebar.MenuAction
									{...props}
									showOnHover
									class="rounded-sm data-[state=open]:bg-accent"
								>
									<DotsIcon />
									<span class="sr-only">More</span>
								</Sidebar.MenuAction>
							{/snippet}
						</DropdownMenu.Trigger>
						<DropdownMenu.Content
							class="w-24 rounded-lg"
							side={sidebar.isMobile ? "bottom" : "right"}
							align={sidebar.isMobile ? "end" : "start"}
						>
							<DropdownMenu.Item>
								<FolderIcon />
								<span>Open</span>
							</DropdownMenu.Item>
							<DropdownMenu.Item>
								<Share3Icon />
								<span>Share</span>
							</DropdownMenu.Item>
							<DropdownMenu.Separator />
							<DropdownMenu.Item variant="destructive">
								<TrashIcon />
								<span>Delete</span>
							</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				</Sidebar.MenuItem>
			{/each}
		</Sidebar.Menu>
	</Sidebar.Group>
{/if}
