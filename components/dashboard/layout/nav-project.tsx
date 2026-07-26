"use client";

import {
  Folder,
  Forward,
  MoreHorizontal,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { Project } from "@/types/task";

import {
  Menu,
  MenuPopup,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { IconPlus } from "@tabler/icons-react";
import { useProjectStore } from "@/store/project-store";
import { ProjectDialog } from "@/components/dashboard/features/project/project-dialog";

export function NavProjects({ projects }: { projects: Project[] }) {
  const { isMobile, setOpenMobile } = useSidebar();
  const { deleteProject, setDialogOpen } = useProjectStore();

  return (
    <SidebarGroup className="border-t group-data-[collapsible=icon]:hidden">
      <div className="flex items-center justify-between">
        <SidebarGroupLabel>Projects</SidebarGroupLabel>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDialogOpen(true);
            setOpenMobile(false);
          }}
        >
          <IconPlus aria-hidden="true" />
          <span className="text-sm text-muted-foreground">Add</span>
        </Button>
      </div>

      <SidebarMenu>
        {projects.map((item) => (
          <SidebarMenuItem key={item.id}>
            <SidebarMenuButton
              render={<a href={`/dashboard/project/${item.id}`} />}
            >
              <span>{item.name}</span>
            </SidebarMenuButton>
            <Menu>
              <MenuTrigger render={<SidebarMenuAction showOnHover />}>
                <MoreHorizontal />
                <span className="sr-only">More</span>
              </MenuTrigger>
              <MenuPopup
                className="w-48 rounded-lg"
                side={isMobile ? "bottom" : "right"}
                align={isMobile ? "end" : "start"}
              >
                <MenuItem render={<a href={`/dashboard/project/${item.id}`} />}>
                  <Folder className="mr-2 text-muted-foreground" />
                  <span>View Project</span>
                </MenuItem>
                <MenuSeparator />
                <MenuItem onClick={() => deleteProject(item.id)}>
                  <Trash2 className="mr-2 text-muted-foreground" />
                  <span>Delete Project</span>
                </MenuItem>
              </MenuPopup>
            </Menu>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
