<script lang='ts' module>
   import type { Snippet } from 'svelte';
	import { type VariantProps, tv } from "tailwind-variants";
   import { cn } from 'cn';

   export const cardVariants = tv({
      variants: {
         variant: {
            destructive: 'ring-destructive/40 bg-destructive/10 border'
         }
      },
      defaultVariants: {
         variant: 'destructive'
      }
   })

   export type CardVariant = VariantProps<typeof cardVariants>['variant'];

   import * as Card from '#lib/components/ui/card/index.js';
</script>

<script lang='ts'>
   let {children, title, description, variant = 'destructive'}
   :{
      children?:Snippet, 
      title?: string, 
      description?: string,
      variant?:CardVariant
   } = $props();
</script>

<Card.Root class={cn(cardVariants({variant}))}>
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
   {@render children?.()}
</Card.Root>
