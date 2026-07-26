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
import { ProjectDialog } from "@/components/dashboard/features/project/project-dialog";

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
    <>
      <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader className="h-14 justify-center">
          <SidebarMenuButton render={<a href="#link" />}>
            <IconBrandAppgallery />
            <span className="font-medium">Efferd</span>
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
      <ProjectDialog />
    </>
  );
}
