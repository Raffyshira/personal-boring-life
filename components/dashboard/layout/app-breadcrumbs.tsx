"use client";

import type { ReactNode } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { usePathname } from "next/navigation";
import { navLinks } from "@/components/dashboard/layout/app-shared";

/** Current page segment shown in the header — pass a nav item or `{ title, icon? }`. */
export type AppBreadcrumbPage = {
  title: string;
  icon?: ReactNode;
};

export function AppBreadcrumbs({ page }: { page?: AppBreadcrumbPage | null }) {
  const pathname = usePathname();

  let activePage = page;

  if (!activePage) {
    activePage = navLinks.find((item) => {
      if (!item.path || item.path === "#") return false;
      if (item.path === "/dashboard") return pathname === "/dashboard";
      return pathname === item.path || pathname.startsWith(item.path + "/");
    });
  }

  if (!activePage?.title) {
    return null;
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbPage className="flex items-center gap-2 [&>svg]:size-3.5">
            {activePage?.icon}
            {activePage?.title}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
