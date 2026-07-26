import type { ReactNode } from "react";
import {
  IconLayoutGrid,
  IconChartBar,
  IconBriefcase,
  IconUsers,
  IconPlug,
  IconKey,
  IconSettings,
  IconCreditCard,
  IconHelpCircle,
  IconBook,
  IconTarget,
  IconBell,
  IconUser,
  IconClipboardList,
  IconMapPin,
  IconActivity,
} from "@tabler/icons-react";

export type SidebarNavItem = {
  title: string;
  path?: string;
  icon?: ReactNode;
  isActive?: boolean;
  exact?: boolean;
  subItems?: SidebarNavItem[];
};

export type SidebarNavGroup = {
  label?: string;
  items: SidebarNavItem[];
};

export const navGroups: SidebarNavGroup[] = [
  {
    items: [
      {
        title: "Dashboard",
        path: "/dashboard",
        icon: <IconLayoutGrid />,
      },
    ],
  },
  {
    label: "Features",
    items: [
      {
        title: "Transactions",
        path: "/dashboard/transactions",
        icon: <IconChartBar />,
      },
      {
        title: "Subscriptions",
        path: "/dashboard/subscriptions",
        icon: <IconCreditCard />,
      },
      {
        title: "Jobs Tracker",
        path: "/dashboard/job-tracker",
        icon: <IconBriefcase />,
      },
      {
        title: "Budgeting",
        path: "/dashboard/budgeting",
        icon: <IconTarget />,
      },
      {
        title: "My Tasks",
        path: "/dashboard/my-tasks",
        icon: <IconClipboardList />,
      },
      {
        title: "Habits",
        path: "/dashboard/habits",
        icon: <IconActivity />,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "My Profile",
        path: "/dashboard/profile",
        icon: <IconUser />,
      },
      {
        title: "Settings",
        path: "#/settings",
        icon: <IconSettings />,
      },
      {
        title: "Notifications",
        path: "/dashboard/notifications",
        icon: <IconBell />,
      },
    ],
  },
];

export const footerNavLinks: SidebarNavItem[] = [
  {
    title: "Help Center",
    path: "#/help",
    icon: <IconHelpCircle />,
  },
  {
    title: "Documentation",
    path: "#/documentation",
    icon: <IconBook />,
  },
];

export const navLinks: SidebarNavItem[] = [
  ...navGroups.flatMap((group) =>
    group.items.flatMap((item) =>
      item.subItems?.length ? [item, ...item.subItems] : [item]
    )
  ),
  ...footerNavLinks,
];
