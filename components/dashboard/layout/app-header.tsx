import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AppBreadcrumbs } from "@/components/dashboard/layout/app-breadcrumbs";
import { navLinks } from "@/components/dashboard/layout/app-shared";
import { NavUser } from "@/components/dashboard/layout/nav-user";
import { IconSend, IconBell } from "@tabler/icons-react";
import { SidebarTrigger } from "../../ui/sidebar";
import { DecorIcon } from "../../ui/decor-icon";
import { ModeSwitcher } from "../../theme-switcher";
import { NotificationPopover } from "../shared/notification-popover";

const activeItem = navLinks.find((item) => item.isActive);

export function AppHeader() {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-14 w-full shrink-0 items-center justify-between gap-2 rounded-t-2xl border-b px-4 md:px-6",
        "bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/50"
      )}
    >
      {/* <DecorIcon className="hidden md:block" position="bottom-left" /> */}
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <Separator
          className="mr-2 h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        <AppBreadcrumbs page={activeItem} />
      </div>
      <div className="flex items-center gap-3">
        <NotificationPopover />
        <ModeSwitcher />
        <Separator
          className="h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        <NavUser />
      </div>
    </header>
  );
}
