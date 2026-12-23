<script lang='ts'>
   import type { ResolvedPathname } from '$app/types';
   export type TabNav = {
      name: string,
      path: ResolvedPathname
   }[]
   import { page } from '$app/state';
   import {Button} from '#lib/components/ui/button/index.js';
   let {nav, class: ClassName}:{nav:TabNav, class?:string} = $props();
</script>

<nav class='overflow-hidden {ClassName}'>
   <ul class='flex flex-row gap-1/2 sm:gap-2 overflow-y-auto dark:bg-input/70 bg-input/60 p-1 py-1 rounded-lg'>
      {#each nav as n (n)}
         <li>
            <Button class='py-0 rounded-md! text-xs sm:text-sm {page.url.pathname === n.path && "bg-background hover:bg-background"}' size='sm' variant='secondary' href={n.path}>{n.name}</Button>
         </li>
      {/each}
   </ul>
</nav>
