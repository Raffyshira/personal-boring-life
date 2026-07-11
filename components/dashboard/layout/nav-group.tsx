"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import type { SidebarNavGroup } from "@/components/dashboard/layout/app-shared";
import { IconChevronRight } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

function NavGroupItem({ item, pathname }: { item: any; pathname: string }) {
  const isPathActive = (itemPath?: string, exact?: boolean) => {
    if (!itemPath || itemPath === "#") return false;
    if (itemPath === "/dashboard" || exact) {
      return pathname === itemPath;
    }
    return pathname === itemPath || pathname.startsWith(itemPath + "/");
  };

  const isItemActive = isPathActive(item.path, item.exact) || item.isActive;
  const hasActiveSub = item.subItems?.some(
    (sub: any) => isPathActive(sub.path, sub.exact) || sub.isActive
  );

  const [open, setOpen] = useState(!!isItemActive || !!hasActiveSub);

  return (
    <Collapsible
      className="group/collapsible"
      open={open}
      onOpenChange={setOpen}
      render={<SidebarMenuItem />}
    >
      {item.subItems?.length ? (
        <>
          <CollapsibleTrigger
            render={<SidebarMenuButton isActive={isItemActive} />}
            className="data-panel-open:[&>svg.ml-auto]:rotate-90"
          >
            {item.icon}
            <span>{item.title}</span>
            <IconChevronRight className="ml-auto transition-transform duration-200" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.subItems?.map((subItem: any) => {
                const isSubActive =
                  isPathActive(subItem.path, subItem.exact) || subItem.isActive;

                return (
                  <SidebarMenuSubItem key={subItem.title}>
                    <SidebarMenuSubButton
                      isActive={isSubActive}
                      render={<Link href={subItem.path || "#"} />}
                    >
                      {subItem.icon}
                      <span>{subItem.title}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                );
              })}
            </SidebarMenuSub>
          </CollapsibleContent>
        </>
      ) : (
        <SidebarMenuButton
          isActive={isItemActive}
          tooltip={item.title}
          className={`${isItemActive ? "rounded-full shadow data-active:bg-white data-active:text-black" : "rounded-full"}`}
          render={<Link href={item.path || "#"} />}
        >
          {item.icon}
          <span
            className={`${isItemActive ? "font-medium data-active:text-black" : "font-normal text-foreground/75"}`}
          >
            {item.title}
          </span>
        </SidebarMenuButton>
      )}
    </Collapsible>
  );
}

export function NavGroup({ label, items }: SidebarNavGroup) {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
      <SidebarMenu>
        {items.map((item) => (
          <NavGroupItem key={item.title} item={item} pathname={pathname} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
