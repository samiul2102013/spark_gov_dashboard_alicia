'use client'

import { NavMain } from '@/components/main/nav-main'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarRail,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from '@/components/ui/sidebar'
import { LayoutDashboard, BellRing, Map as MapIcon, Building2, BrainCircuit, Settings, LogOutIcon } from 'lucide-react'
import * as React from 'react'
import { useAuth } from '@/hooks/useAuth'

export const data = {
    navMain: [
        {
            title: 'Overview',
            url: '/',
            icon: <LayoutDashboard />,
        },
        {
            title: 'Alerts',
            url: '/alerts',
            icon: <BellRing />,
        },
        {
            title: 'Map',
            url: '/map',
            icon: <MapIcon />,
        },
        {
            title: 'Infrastructure',
            url: '/infrastructure',
            icon: <Building2 />,
        },
        {
            title: 'AI Reports',
            url: '/ai-reports',
            icon: <BrainCircuit />,
        },
        {
            title: 'Settings',
            url: '/settings',
            icon: <Settings />,
        },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { logout } = useAuth()
    const { mutate } = logout

    return (
        <Sidebar variant="floating" collapsible="icon" {...props}>
            <SidebarHeader className="pt-6 pb-2 bg-transparent">
                <div className="flex justify-center w-full px-2">
                    <div className="h-12 w-full flex items-center justify-center gap-2 overflow-hidden">
                        <img src="/logo.png" alt="Logo" className="h-12 w-12 object-contain shrink" />
                        <h1 className="font-bold text-primary text-3xl truncate group-data-[collapsible=icon]:hidden">SPARK</h1>
                    </div>
                </div>
            </SidebarHeader>
            <SidebarContent className="bg-transparent px-0">
                <NavMain items={data.navMain} />
            </SidebarContent>
            <SidebarFooter className="bg-transparent pb-4 px-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => mutate()} className="text-destructive font-medium mt-1">
                            <LogOutIcon />
                            <span>Log out</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
