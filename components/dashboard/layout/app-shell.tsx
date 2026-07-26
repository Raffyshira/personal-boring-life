import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/layout/app-sidebar";
import { AppHeader } from "@/components/dashboard/layout/app-header";
import { cn } from "@/lib/utils";
import React from "react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden">
      <SidebarProvider className="relative h-svh py-2">
        <AppSidebar />
        <SidebarInset className="md:peer-data-[variant=inset]:ml-0">
          <AppHeader />
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
