import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/layout/app-sidebar";
import { AppHeader } from "@/components/dashboard/layout/app-header";
import { ProjectDialog } from "@/components/dashboard/features/task-manager/project/project-dialog";
import { cn } from "@/lib/utils";
import React from "react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <ProjectDialog />
      <SidebarInset>
        <AppHeader />
        <div
          className={cn(
            "flex flex-1 flex-col overflow-hidden p-4 md:p-6",
            "mx-auto w-full max-w-(--app-wrapper-max-width)"
          )}
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
