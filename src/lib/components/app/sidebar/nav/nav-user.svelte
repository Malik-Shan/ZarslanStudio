<script lang="ts">
	import type { NavData } from "#lib/components/app/sidebar/nav/data.js";

	import { CreditCardIcon, EllipsisVertical, LogOutIcon, UserCircleIcon } from "@lucide/svelte";
	
	import Spinner from "#lib/components/ui/spinner/spinner.svelte";
	import Badge from "#lib/components/ui/badge/badge.svelte"
	import * as Avatar from "#lib/components/ui/avatar/index.js";
	import * as DropdownMenu from "#lib/components/ui/dropdown-menu/index.js";
	import * as Sidebar from "#lib/components/ui/sidebar/index.js";

	import { resolve } from "$app/paths";
	import { page } from "$app/state";
	import {getLogoutContext} from '#lib/store/logout.svelte.ts';
	import { getUserContext } from "#lib/store/user.svelte.ts";

	const sidebar = Sidebar.useSidebar();
	const user = getUserContext();
	const logout = getLogoutContext();

	const returnTo = $derived(new URLSearchParams({
		returnTo: page.url.pathname+page.url.search+page.url.hash
	}).toString());
	const navigation = $derived<Record<string, NavData>>({
		profile: {
			title: "Profile",
			url: resolve(`/(app)/user/settings?${returnTo}`),
			icon: UserCircleIcon,
		},
		billing: {
			title: "Billing",
			url: resolve(`/(app)/user/billing?${returnTo}`),
			icon: CreditCardIcon
		}
	})
</script>

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Sidebar.MenuButton
						{...props}
						size="lg"
						class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer"
					>
						<Avatar.Root class="size-8 rounded-lg">
							<Avatar.Image referrerpolicy='no-referrer' src={user.user?.image} alt={user.user?.name} />
							<Avatar.Fallback class="rounded-lg">CN</Avatar.Fallback>
						</Avatar.Root>
						<div class="grid flex-1 text-start text-sm leading-tight">
							<span class="truncate font-medium">{user.user?.name}</span>
							<span class="truncate text-xs text-muted-foreground">
								{user.user?.email}
							</span>
						</div>
						<EllipsisVertical class="ms-auto size-4" />
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content
				class="w-(--bits-dropdown-menu-anchor-width) min-w-56 rounded-lg"
				side={sidebar.isMobile ? "bottom" : "right"}
				align="end"
				sideOffset={4}
			>
				<DropdownMenu.Label class="p-0 font-normal">
					<div class="flex items-center gap-2 px-1 py-1.5 text-start text-sm">
						<Avatar.Root class="size-8 rounded-lg">
							<Avatar.Image referrerpolicy='no-referrer' src={user.user?.image} alt={user.user?.name} />
							<Avatar.Fallback class="rounded-lg">ZS</Avatar.Fallback>
						</Avatar.Root>
						<div class="grid flex-1 text-start text-sm leading-tight">
							<span class="truncate font-medium">{user.user?.name}</span>
							<span class="truncate text-xs text-muted-foreground">
								{user.user?.email}
							</span>
							<span class='mt-1.5 flex flex-row gap-1'>
								{#each user.user?.role?.split(",") as role (role)}
									<Badge variant='secondary'>{role.toLowerCase()}</Badge>
								{/each}
							</span>
						</div>
					</div>
				</DropdownMenu.Label>
				<DropdownMenu.Separator />
				<DropdownMenu.Group>
					{#each Object.values(navigation) as nav (nav.title)}
						<DropdownMenu.Item class='cursor-pointer'>
							{#snippet child({props})}
								<a {...props} href={nav.url}>
									<nav.icon />
									{nav.title}
								</a>
							{/snippet}
						</DropdownMenu.Item>
					{/each}
				</DropdownMenu.Group>
				<DropdownMenu.Separator />
				<DropdownMenu.Item variant='destructive' disabled={logout.loggingout} onclick={async () => {await logout.logout()}}>
					{#if logout.loggingout}
						<Spinner />
					{:else}
						<LogOutIcon />
					{/if}
					Log out
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Sidebar.MenuItem>
</Sidebar.Menu>
