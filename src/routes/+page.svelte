<script lang='ts'>
    import Logo from '#lib/assets/favicon/android-chrome-512x512.png'
    import {Button} from '#lib/components/ui/button/index.js';

    import { resolve } from '$app/paths';
</script>

<svelte:head>
    <title>Coming Soon</title>
</svelte:head>

<div class='min-h-svh relative flex flex-col md:gap-10 gap-6 items-center justify-center'>
    <Button variant='outline' class='absolute top-8 right-8 rounded-full px-4' href={resolve('/(app)/dashboard')}>Beta Test</Button>
    <h1 class='sm:text-6xl md:text-7xl lg:text-8xl text-5xl font-bold font-serif'>Coming Soon</h1>
    <div class='flex flex-row items-center gap-3 md:gap-4'>
        <img class='md:max-w-12 max-w-9 rounded-sm md:rounded-md' src={Logo} alt='zarslan studio logo' />
        <h2 class='md:text-xl text-lg font-semibold'>Zarslan Studio</h2>
    </div>
</div>
