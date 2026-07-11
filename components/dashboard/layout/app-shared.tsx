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
    label: "Overview",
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
        title: "Task Manager",
        icon: <IconClipboardList />,
        subItems: [
          {
            title: "Overview",
            path: "/dashboard/task-manager",
            exact: true,
          },
          {
            title: "My Tasks",
            path: "/dashboard/task-manager/my-tasks",
          },
          {
            title: "Project Management",
            path: "/dashboard/task-manager/project-management",
          },
        ],
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        title: "My Profile",
        path: "#/settings",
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
