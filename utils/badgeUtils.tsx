import React from "react";
// Import semua ikon yang dibutuhkan
import {
  IconHome,
  IconBuilding,
  IconRefresh,
  IconBriefcase,
  IconClock,
  IconFileDescription,
  IconDeviceLaptop,
} from "@tabler/icons-react";

import { GraduationCap } from "lucide-react";

import { VariantProps } from "class-variance-authority";
import { badgeVariants } from "@/components/ui/badge";

export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];

interface BadgeConfig {
  variant: BadgeVariant;
  icon: React.ElementType | null;
}

const BADGE_DICTIONARY: Record<string, BadgeConfig> = {
  // Work Types
  remote: { variant: "success", icon: IconHome },
  hybrid: { variant: "warning", icon: IconRefresh },
  "on-site": { variant: "info", icon: IconBuilding },

  "full-time": { variant: "success", icon: IconBriefcase },
  "part-time": { variant: "warning", icon: IconClock },
  contract: { variant: "info", icon: IconFileDescription },
  internship: { variant: "secondary", icon: GraduationCap },
  freelance: { variant: "outline", icon: IconDeviceLaptop },
};

// --- FUNGSI UTILITY ---

export const getBadgeVariant = (value: string | undefined): BadgeVariant => {
  if (!value) return "secondary";
  return BADGE_DICTIONARY[value.toLowerCase()]?.variant || "secondary";
};

export const renderBadgeIcon = (value: string | undefined) => {
  if (!value) return null;

  const config = BADGE_DICTIONARY[value.toLowerCase()];

  const IconComponent = config?.icon;

  if (!IconComponent) return null;

  return <IconComponent size={4} aria-hidden="true" />;
};
