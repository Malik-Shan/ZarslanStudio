<script lang='ts'>
   import type { LayoutProps } from "./$types";
   import type { ResolvedPathname } from "$app/types";

   import {page} from "$app/state";
   import { resolve } from "$app/paths";

   import { Logout } from "#lib/store/logout.svelte.ts";

   import { ArrowLeft, LogOutIcon, Copy } from "@lucide/svelte";
   import CopyButton from '#lib/components/global/CopyButton.svelte';
   import ThemeSwitcher from "#lib/components/global/ThemeSwitcher.svelte";
   import TabNav from "#lib/components/global/TabNav.svelte";

   import * as Avatar from "#lib/components/ui/avatar/index.js";
   import {Badge} from "#lib/components/ui/badge/index.js";
   import Button from "#lib/components/ui/button/button.svelte";
   import Spinner from "#lib/components/ui/spinner/spinner.svelte";
   import * as Card from '#lib/components/ui/card/index.js';
   import { getUserContext } from "#lib/store/user.svelte.ts";

   let {children} : LayoutProps = $props();

   let nav:Array<{name: string, path: ResolvedPathname}> = [
      {name: 'setting', path: resolve('/(app)/user/settings')},
      {name: 'organizations', path: resolve('/(app)/user/organizations')},
      {name: 'invitations', path: resolve('/(app)/user/invitations')},
      {name: 'plan', path: resolve('/(app)/user/plan')},
   ]

   const user = getUserContext();
   let logout = new Logout;

</script>

<main class='px-8 py-8 max-w-300 mx-auto overflow-y-auto'>
   <div class='flex flex-col'>
      <header class='mb-8 flex flex-row items-center justify-between'>
         <Button href={page.url.searchParams.get('returnTo') ?? resolve('/(app)/dashboard')} variant='ghost'>
            <ArrowLeft />
            Dashboard
         </Button>
         <div class='flex flex-row gap-2'>
            <ThemeSwitcher variant='ghost' />
            <Button class='gap-3 cursor-pointer' variant='ghost' size='sm'
            onclick={() => logout.logout()}>
               {#if logout.loggingout}
                  <Spinner />
               {:else}
                  <LogOutIcon />
               {/if}
               Logout
            </Button>
         </div>
      </header>
      <div class='grid grid-cols-1 md:grid-cols-[300px_1fr] gap-12'>
         <aside class='flex flex-col gap-4'>

            <div class='flex flex-col'>
               <Avatar.Root class='w-30! h-30! mx-auto mb-4'>
                  <Avatar.Fallback>ZS</Avatar.Fallback>
                  <Avatar.Image referrerpolicy='no-referrer' src={user.user?.image} />
               </Avatar.Root>
               <h3 class='text-center font-bold text-lg'>{user.user?.name}</h3>
               <h3 class='text-center text-muted-foreground text-sm truncate'>{user.user?.email}</h3>
               <CopyButton size='xs' variant='outline' class='mx-auto mt-3' bind:value={user.user!.id}>
                  {#snippet success()}
                     <Copy /> Copied
                  {/snippet}
                  <Copy /> UserId
               </CopyButton>
            </div>


            <Card.Root size='sm' >
               <Card.Header>
                  <Card.Title>Plan</Card.Title>
                  <Card.Description>testing</Card.Description>
                  <Card.Action>
                     <Badge variant='outline' class='block mx-auto'>free plan</Badge>
                  </Card.Action>
               </Card.Header>
               <Card.Content></Card.Content>
            </Card.Root>

         </aside>
         <section>
            <TabNav class='mb-4' {nav} />
            {@render children?.()}
         </section>
      </div>
   </div>
</main>
