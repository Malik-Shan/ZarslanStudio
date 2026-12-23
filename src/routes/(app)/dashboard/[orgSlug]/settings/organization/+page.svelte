<script lang='ts'>
    import { authClient } from "#lib/auth/authClient.ts";
    import { getOrganizationManager } from '#lib/store/organization/manager.svelte.js';
    import { checkOrgPermissions } from "#lib/authorization/organization.ts";
    import { toast } from "svelte-sonner";

    import DeleteOrganization from "#lib/components/app/org/DeleteOrganization.svelte";

    import {Input} from "#lib/components/ui/input/index.js"
    import * as Card from '#lib/components/ui/card/index.js';
    import * as Avatar from '#lib/components/ui/avatar/index.js';

    import type { PageProps } from "./$types";

    type Permissions = {
        org_delete: boolean
        org_update: boolean
        member_delete: boolean
        member_update: boolean
        invitation_create: boolean
        invitation_cancel: boolean
    };

    const orgManager = getOrganizationManager();

    let orgName = $state<string>("");
    let originalOrgName = $state<string>("");
    let updatingOrgName = $state(false);

    orgName = orgManager.activeOrganization?.name ?? "";
    originalOrgName = orgManager.activeOrganization?.name ?? "";

    async function updateOrgName() {
        const name = orgName.trim();
        if (!name || name === originalOrgName) return;
        if (!orgManager.activeOrganization) return;
        updatingOrgName = true;
        await authClient.organization.update({
            data: { name },
            organizationId: orgManager.activeOrganization.id
        })
        .then((res) => {
            if (res.error) {
                throw new Error(res.error.message || "Failed to update organization name.");
            }
            originalOrgName = res.data.name;
            if(orgManager.activeOrganization){
                orgManager.activeOrganization.name = name;
            };
            toast.success("Organization updated successfully");
        })
        .catch((err) => {
            orgName = originalOrgName;
            toast.error(
                err instanceof Error ? err.message : "Failed to update organization name."
            );
        })
        .finally(() => {
            updatingOrgName = false;
        })


    };

    let {data}: PageProps = $props();

    const orgPermissions = $derived.by<Permissions>(():Permissions => {
        return {
            org_delete : checkOrgPermissions({role: data.member.role, permissions: {organization: ['delete']}}),
            org_update : checkOrgPermissions({role: data.member.role , permissions: {organization: ['update']}}),
            member_delete : checkOrgPermissions({role: data.member.role, permissions: {member: ['delete']}}),
            member_update : checkOrgPermissions({role: data.member.role, permissions: {member: ['update']}}),
            invitation_create : checkOrgPermissions({role: data.member.role, permissions: {invitation: ['create']}}),
            invitation_cancel : checkOrgPermissions({role: data.member.role, permissions: {invitation: ['cancel']}}),
        }
    })
</script>

<svelte:head>
    <title>Settings - Organization</title>
</svelte:head>

<h1 class='text-2xl font-bold'>Organization Settings</h1>
<Card.Root>
    <Card.Header>
        <Card.Title>Organization Info</Card.Title>
        <Card.Description>Change information about your organization.</Card.Description>
    </Card.Header>
    <Card.Content>
        <div class='flex flex-row gap-8'>
            <Input
                bind:value={orgName}
                type="text"
                disabled={updatingOrgName || !orgPermissions.org_update}
                onkeydown={(e: KeyboardEvent) => {
                    if(!orgPermissions.org_update) return;
                    if (e.key === "Enter") {
                        e.preventDefault();
                        updateOrgName();
                    }
                }}
            />
            <Avatar.Root class='w-30! h-30! after:rounded-md!'>
                <Avatar.Image class='rounded-md!' src={orgManager.activeOrganization?.logo} />
                <Avatar.Fallback class='rounded-md!' >ZS</Avatar.Fallback>
            </Avatar.Root>
        </div>
    </Card.Content>
</Card.Root>
<DeleteOrganization role={data.member.role} />
