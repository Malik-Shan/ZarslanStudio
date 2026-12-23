 import type { Component } from "svelte"
 import type { ResolvedPathname } from "$app/types";
 import {resolve} from '$app/paths';

import CameraIcon from "@lucide/svelte/icons/camera";
import ChartBarIcon from "@lucide/svelte/icons/chart-bar";
import LayoutDashboardIcon from "@lucide/svelte/icons/layout-dashboard";
import DatabaseIcon from "@lucide/svelte/icons/database";
import FileSparklesIcon from "@lucide/svelte/icons/square-sparkles";
import FileTextIcon from "@lucide/svelte/icons/file-text";
import FileTypeIcon from "@lucide/svelte/icons/file-type";
import FolderIcon from "@lucide/svelte/icons/folder";
import CircleHelpIcon from "@lucide/svelte/icons/circle-help";
import ListIcon from "@lucide/svelte/icons/list";
import FileChartColumnIcon from "@lucide/svelte/icons/file-chart-column";
import SearchIcon from "@lucide/svelte/icons/search";
import SettingsIcon from "@lucide/svelte/icons/settings";
import UsersIcon from "@lucide/svelte/icons/users";

export type NavData = {
 title: string,
 icon: Component,
 url: ResolvedPathname,
 isActive?:boolean,
 subNav?: NavData
}
type Data = {
    user: {
        name: string,
        email: string
        avatar: string
    },
    navMain: Array<{
        title: string,
        url: ResolvedPathname,
        icon: Component
    }>,
    navClouds: Array<{
        title: string,
        icon: Component,
        url: ResolvedPathname,
        isActive?: boolean,
        items: Array<{
            title: string,
            url: ResolvedPathname
        }>
    }>,
    navSecondary: Array<{
        title: string,
        url: ResolvedPathname
        icon: Component,
    }>,
    documents: Array<{
        name: string,
        url: ResolvedPathname
        icon: Component,
    }>
}

export const data:Data = {
    user: {
        name: "shadcn",
        email: "m@example.com",
        avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
        {
            title: "Dashboard",
            url: resolve("/"),
            icon: LayoutDashboardIcon,
        },
        {
            title: "Lifecycle",
            url: resolve("/"),
            icon: ListIcon,
        },
        {
            title: "Analytics",
            url: resolve("/"),
            icon: ChartBarIcon,
        },
        {
            title: "Projects",
            url: resolve("/"),
            icon: FolderIcon,
        },
        {
            title: "Team",
            url: resolve("/"),
            icon: UsersIcon,
        },
    ],
    navClouds: [
        {
            title: "Capture",
            icon: CameraIcon,
            isActive: true,
            url: resolve("/"),
            items: [
                {
                    title: "Active Proposals",
                    url: resolve("/"),
                },
                {
                    title: "Archived",
                    url: resolve("/"),
                },
            ],
        },
        {
            title: "Proposal",
            icon: FileTextIcon,
            url: resolve("/"),
            items: [
                {
                    title: "Active Proposals",
                    url: resolve("/"),
                },
                {
                        title: "Archived",
                        url: resolve("/"),
                },
            ],
        },
        {
            title: "Prompts",
            icon: FileSparklesIcon,
            url: resolve("/"),
            items: [
                {
                    title: "Active Proposals",
                    url: resolve("/"),
                },
                {
                    title: "Archived",
                    url: resolve("/"),
                },
            ],
        },
    ],
    navSecondary: [
        {
            title: "Settings",
            url: resolve("/(app)/user/setting"),
            icon: SettingsIcon,
        },
        {
            title: "Get Help",
            url: resolve("/"),
            icon: CircleHelpIcon,
        },
        {
            title: "Search",
            url: resolve("/"),
            icon: SearchIcon,
        },
    ],
    documents: [
        {
            name: "Data Library",
            url: resolve("/"),
            icon: DatabaseIcon,
        },
        {
            name: "Reports",
            url: resolve("/"),
            icon: FileChartColumnIcon,
        },
        {
            name: "Word Assistant",
            url: resolve("/"),
            icon: FileTypeIcon,
        },
    ],
};
