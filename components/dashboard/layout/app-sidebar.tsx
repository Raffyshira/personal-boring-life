"use client";

import { useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { NavGroup } from "./nav-group";
import { cn } from "@/lib/utils";

import {
  footerNavLinks,
  navGroups,
} from "@/components/dashboard/layout/app-shared";
import { NavProjects } from "./nav-project";
import { useProjectStore } from "@/store/project-store";
import { IconBrandAppgallery } from "@tabler/icons-react";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const {
    projects,
    fetchProjects,
    subscribeToRealtime,
    unsubscribeFromRealtime,
  } = useProjectStore();

  useEffect(() => {
    fetchProjects();
    subscribeToRealtime();
    return () => {
      unsubscribeFromRealtime();
    };
  }, [fetchProjects, subscribeToRealtime, unsubscribeFromRealtime]);

  return (
    <Sidebar
      className={cn(
        "*:data-[slot=sidebar-inner]:bg-accent",
        "*:data-[slot=sidebar-inner]:dark:bg-[radial-gradient(60%_18%_at_10%_0%,--theme(--color-foreground/.08),transparent)]"
      )}
      collapsible="icon"
      variant="sidebar"
    >
      <SidebarHeader className="h-14 justify-center border-b px-2 pb-1">
        <SidebarMenuButton size="lg" render={<a href="#link" />}>
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <IconBrandAppgallery className="size-4" />
          </div>
          <div className="flex flex-col gap-0.5 leading-none">
            <span className="font-medium">Proxima Centauri</span>
          </div>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group, index) => (
          <NavGroup key={`sidebar-group-${index}`} {...group} />
        ))}

        <NavProjects projects={projects} />
      </SidebarContent>
      <SidebarFooter className="gap-0 p-0">
        <SidebarMenu className="border-t p-2">
          {footerNavLinks.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                className="text-muted-foreground"
                isActive={item.isActive}
                size="sm"
                render={<a href={item.path} />}
              >
                {item.icon}
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
        <div className="px-4 pt-4 pb-2 transition-opacity group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:opacity-0">
          <p className="text-[9px] text-nowrap text-muted-foreground">
            © {new Date().getFullYear()} Efferd LLC
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
