<script lang='ts'>
    import type { PageProps } from './$types';
    import type { TaskInsert } from '#lib/server/db/types.ts';

    import {page} from '$app/state'
    import { getTasks, createTask } from '#lib/remote/tasks.remote.ts';
    import { fieldRequirement } from '#lib/zod/util.ts';
    import { toast } from 'svelte-sonner';
    import { TaskPriorityEnum, TaskStatusEnum, createTaskSchema } from '#lib/zod/db/tasks.ts';

    import { MoveRightIcon } from '@lucide/svelte';

    import {Button, buttonVariants} from '#lib/components/ui/button/index.js';
    import {Spinner} from '#lib/components/ui/spinner/index.js';
    import {Checkbox} from '#lib/components/ui/checkbox/index.js';
    import {Badge} from '#lib/components/ui/badge/index.js';
    import {Skeleton} from '#lib/components/ui/skeleton/index.js';
    import SpeechToText from '#lib/components/global/SpeechToText.svelte';
    import * as InputGroup from '#lib/components/ui/input-group/index.js';
    import * as Field from '#lib/components/ui/field/index.js';
    import * as Card from '#lib/components/ui/card/index.js';
    import * as Dialog from '#lib/components/ui/dialog/index.js';
    import * as Select from '#lib/components/ui/select/index.js';
    import * as Table from '#lib/components/ui/table/index.js';
    import { cn } from 'cn';

    let {data}:PageProps = $props();

    const tasks = $derived(getTasks({organizationId: data.organization.id, limit: 10}));

    const TaskPriorityOptions = TaskPriorityEnum.options.map((p) => ({value: p, label: p}))
    const TaskStatusOptions = TaskStatusEnum.options.map((p) => ({value: p, label: p}))

    type NewTask = Pick<TaskInsert, 'title'|'description'|'priority'|'status'|'dueDate'>
    let newTask = $state<NewTask>({
        title: "",
        description: null,
        priority: "medium",
        status: "todo",
        dueDate: null 
    })

    let new_task_status = $state({
        creating: false,
        dialogOpen: false
    })

    const titleMaxLength = createTaskSchema.shape.title.maxLength as number;
    const descriptionMaxLength = createTaskSchema.shape.description.unwrap().unwrap().maxLength as number;

    let newTaskRequirements = $derived({
        title: newTask.title.trim().length <= titleMaxLength,
        description: (newTask.description?.trim().length ?? 0) <= descriptionMaxLength
    })

    async function createNewTask(){
        new_task_status.creating = true;
        return createTask({organizationId: data.organization.id, ...newTask})
        .then((task) => {
                if(task.error) throw new Error(task.error.message ?? 'Failed to create new task.')
                toast.success('Task created successfully.');
                tasks.refresh();
                new_task_status.dialogOpen = false;
                resetTaskForm();
            })
        .catch((err) => {
                toast.error(err.message ?? 'Something went wrong.' )
            })
        .finally(() => {
            new_task_status.creating = false;
        })
    }

    function resetTaskForm(){
        newTask.title = "";
        newTask.description = null;
        newTask.priority = 'medium';
        newTask.status = 'todo';
        newTask.dueDate = null
    }

</script>
<svelte:head>
    <title>Dashboard - {page.params.orgSlug}</title>
</svelte:head>

<div class='grid grid-cols-12 gap-4'>
    <div class='col-span-12 lg:col-span-7'>
        <Card.Root size='sm'>
            <Card.Header>
                <Card.Title class='text-lg! font-bold'>Content Schedule</Card.Title>
                <Card.Action>
                    <Button variant='link'>content calender <MoveRightIcon /></Button>
                </Card.Action>
            </Card.Header>
            <Card.Content>
                <Table.Root>
                    <Table.Body>
                        <Table.Row>
                            <Table.Cell class='text-center text-muted-foreground font-bold text-xl py-8'>Coming Soon</Table.Cell>
                        </Table.Row>
                    </Table.Body>
                </Table.Root>
            </Card.Content>
        </Card.Root>
    </div>
    <div class='col-span-12 lg:col-span-5'>
        <Card.Root class='' size='sm'>
            <Card.Header>
                <Card.Title class='text-lg! font-bold'>Tasks</Card.Title>
                <Card.Description>List of tasks that are assigned to you.</Card.Description>
                <Card.Action>
                    <Dialog.Root bind:open={new_task_status.dialogOpen}>
                        <Dialog.Trigger class={buttonVariants({variant:"outline", size: 'sm'})}>create</Dialog.Trigger>
                        <Dialog.Content class='sm:max-w-[calc(100%-2rem)] md:max-w-[calc(100%-6rem)] lg:max-w-4xl'>
                            <Dialog.Header>
                                <Dialog.Title class='text-xl'>Create New Task</Dialog.Title>
                            </Dialog.Header>
                            <form id='task-creation' class='max-h-[50vh] overflow-y-auto -mx-6! px-6' 
                                onsubmit={(e) => {
                                    e.preventDefault();
                                    createNewTask()
                                }}
                            >
                                <Field.Set>
                                    <Field.Group>
                                        <div class='flex flex-col sm:flex-row gap-4'>
                                            <Field.Field>
                                                {const name = 'status'}
                                                <Field.Label for={name}>Status</Field.Label>
                                                <Select.Root {name} type='single' bind:value={newTask.status} items={TaskStatusOptions}>
                                                    <Select.Trigger id={name} class='w-full'>
                                                        <Select.Value placeholder='Status' />
                                                    </Select.Trigger>
                                                    <Select.Content>
                                                        {#each TaskStatusOptions as opt (opt.label)}
                                                            <Select.Item value={opt.value}>{opt.label}</Select.Item>
                                                        {/each}
                                                    </Select.Content>
                                                </Select.Root>
                                            </Field.Field>
                                            <Field.Field>
                                                {const name = 'priority'}
                                                <Field.Label for={name}>Priority</Field.Label>
                                                <Select.Root type='single' {name} bind:value={newTask.priority} items={TaskPriorityOptions}>
                                                    <Select.Trigger id={name} class='w-full'>
                                                        <Select.Value placeholder='Priority' />
                                                    </Select.Trigger>
                                                    <Select.Content>
                                                        {#each TaskPriorityOptions as opt (opt.label)}
                                                            <Select.Item value={opt.value}>{opt.label}</Select.Item>
                                                        {/each}
                                                    </Select.Content>
                                                </Select.Root>
                                            </Field.Field>
                                        </div>
                                        <Field.Field>
                                            {const name = 'title'}
                                            {const requirement = fieldRequirement(createTaskSchema.shape.title)}
                                            <Field.Label for={name}>
                                                Title
                                                {#if requirement.isOptional}
                                                    <span class='text-muted'>(optional)</span>
                                                {:else}
                                                    <span class='text-destructive'>*</span>
                                                {/if}
                                            </Field.Label>
                                            <InputGroup.Root>
                                                <InputGroup.Input aria-invalid={!newTaskRequirements.title} required={!requirement.isOptional} id={name} bind:value={newTask.title} 
                                                    name={name} placeholder='Record a new reel...' />
                                                <InputGroup.Addon align='block-end'>
                                                    <InputGroup.Text class={cn(!newTaskRequirements.title && 'text-destructive')}>
                                                        {newTask.title.trim().length} / {titleMaxLength}
                                                    </InputGroup.Text>
                                                </InputGroup.Addon>
                                            </InputGroup.Root>
                                        </Field.Field>
                                        <Field.Field>
                                            {const name = 'description'}
                                            {const requirement = fieldRequirement(createTaskSchema.shape.description)}
                                            <Field.Label for={name}>
                                                Description
                                                {#if requirement.isOptional}
                                                    <span class='text-muted-foreground'>(optional)</span>
                                                {:else}
                                                    <span class='text-destructive'>*</span>
                                                {/if}
                                            </Field.Label>
                                            <InputGroup.Root>
                                                <InputGroup.Textarea aria-invalid={!newTaskRequirements.description} id={name} required={!requirement.isOptional} bind:value={newTask.description} name={name} placeholder='Description' />
                                                <InputGroup.Addon align='block-end'>
                                                    <InputGroup.Text class={cn(!newTaskRequirements.description && 'text-destructive')}>
                                                        {newTask.description?.trim().length ?? 0} / {descriptionMaxLength}
                                                    </InputGroup.Text>
                                                    <div class='flex gap-2 items-end ml-auto'>
                                                        <InputGroup.Button variant='destructive' disabled={(newTask.description?.trim().length ?? 0) === 0} onclick={() => newTask.description = null} size='xs'>clear</InputGroup.Button>
                                                        <SpeechToText bind:text={newTask.description} />
                                                    </div>
                                                </InputGroup.Addon>
                                            </InputGroup.Root>
                                        </Field.Field>
                                    </Field.Group>
                                </Field.Set>
                            </form>
                            <Dialog.Footer>
                                <Dialog.Close class={buttonVariants({variant:'secondary'})}>Close</Dialog.Close>
                                <Button type='submit' disabled={new_task_status.creating || !newTaskRequirements.title || !newTaskRequirements.description} form='task-creation' >
                                    {#if new_task_status.creating}
                                        <Spinner />
                                    {/if}
                                    Create
                                </Button>
                            </Dialog.Footer>
                        </Dialog.Content>
                    </Dialog.Root>
                </Card.Action>
            </Card.Header>
            <Card.Content>
                <Table.Root>
                    <Table.Body>
                        {#if tasks.error}
                            <Table.Row>
                                <Table.Cell class='text-center text-destructive font-bold text-xl py-8' colspan={3}>Something went wrong.</Table.Cell>
                            </Table.Row>
                        {:else if tasks.loading}
                            <Table.Row>
                                <Table.Cell colspan={3}><Skeleton class='h-4 roudned-md' /></Table.Cell>
                            </Table.Row>
                            <Table.Row>
                                <Table.Cell colspan={3}><Skeleton class='h-4 roudned-md' /></Table.Cell>
                            </Table.Row>
                            <Table.Row>
                                <Table.Cell colspan={3}><Skeleton class='h-4 roudned-md' /></Table.Cell>
                            </Table.Row>
                        {:else if tasks.ready}
                            {const tasksResponse = $derived(tasks.current)}
                            {#if tasksResponse.error}
                                <Table.Row>
                                    <Table.Cell colspan={3}>{tasksResponse.error.message}</Table.Cell>
                                </Table.Row>
                            {:else if tasksResponse.data.tasks.length === 0}
                                <Table.Row>
                                    <Table.Cell class='text-center text-muted-foreground font-bold text-xl py-8' colspan={3}>No Tasks Available</Table.Cell>
                                </Table.Row>
                            {:else}
                                {#each tasksResponse.data.tasks as task (task.id)}
                                    <Table.Row>
                                        <Table.Cell>
                                            <Checkbox checked={task.status === 'completed'} />
                                        </Table.Cell>
                                        <Table.Cell>
                                            <div
                                                class={[
                                                    task.status === 'completed' && 'line-through',
                                                    'line-clamp-3 wrap-anywhere text-wrap hyphens-auto'
                                                ]}
                                            >
                                                {task.title}
                                            </div>
                                        </Table.Cell>
                                        <Table.Cell class='text-right'><Badge>{task.priority}</Badge></Table.Cell>
                                    </Table.Row>
                                {/each}
                            {/if}
                        {/if}
                    </Table.Body>
                </Table.Root>
                <Card.Footer>
                    {#if tasks.current}
                        {#if !tasks.current.error && tasks.current.data.pagination.hasMore}
                            <Button class='mx-auto' variant='link'>view all<MoveRightIcon /></Button>
                        {/if}
                    {/if}
                </Card.Footer>
            </Card.Content>
        </Card.Root>
    </div>
</div>

