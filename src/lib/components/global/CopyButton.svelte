<script lang="ts">
   import type { Snippet } from "svelte";
   import {
      type ButtonSize, type ButtonVariant 
   } from "../ui/button/button.svelte";

   import { fade, slide } from "svelte/transition";

   import DropdownMenuItem from "../ui/dropdown-menu/dropdown-menu-item.svelte";
   import {Button} from "../ui/button/index.js";
   import { toast } from "svelte-sonner";

   let {value = $bindable(),
      onSuccess,
      success,
      onError,
      size,
      type,
      variant,
      disabled = false,
      children,class: ClassName,
      ...props}:
   {
      value: string,
      onSuccess?: () => void, 
      success?:Snippet,
      onError?: () => void, 
      size?:ButtonSize,
      variant?:ButtonVariant,
      disabled?: boolean,
      class?:string,
      type?:'button' | 'dropdown',
      children?: Snippet} = $props();

   let copied = $state<boolean>(false);

   async function onclick() {
      copied = true;
      await navigator.clipboard.writeText(value)
      .then(() => {
         setTimeout(() => (copied = false), 3000)
         if(onSuccess) onSuccess();
      })
      .catch((err) => {
         toast.error('Failed to copy to the clipboard.')
         console.error("Failed to copy: ", err);
         if(onError) onError()
      })
   }
</script>

{#if type === 'dropdown'}
   <DropdownMenuItem class={ClassName} {disabled} onSelect={(e) => {
      e.preventDefault();
      onclick();
   }} {...props}>
      {#if copied && success}
         {@render success()}
      {:else}
         {@render children?.()}
      {/if}
   </DropdownMenuItem>
{:else}   
   <Button 
      {variant} {size} {disabled} class={ClassName}  {onclick} {...props}>
      {#if copied && success}
         {@render success()}
      {:else}
         {@render children?.()}
      {/if}
   </Button>
{/if}
