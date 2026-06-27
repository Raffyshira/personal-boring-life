import React from "react";
import { getBadgeVariant, renderBadgeIcon } from "@/utils/badgeUtils";
import { Badge } from "@/components/ui/badge";

interface DynamicBadgeProps {
  label: string;
}
export const DynamicBadge = ({ label }: DynamicBadgeProps) => {
  // Panggil utility
  const variant = getBadgeVariant(label);
  const icon = renderBadgeIcon(label);

  return (
    <Badge variant={variant}>
      {icon}
      <span>{label}</span>
    </Badge>
  );
};
