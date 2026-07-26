"use client";

import { ColumnDef } from "@tanstack/react-table";
import { JobApplication } from "@/types/job-tracker";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ConfirmDeleteDialog } from "../../shared/confirm-delete-dialog";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  IconDots,
  IconDotsCircleHorizontal,
  IconExternalLink,
  IconTrash,
} from "@tabler/icons-react";
import Link from "next/link";
import { formatSalaryRange } from "@/lib/utils";
import { DynamicBadge } from "../../shared/dynamic-badge";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

interface JobTrackerColumnsProps {
  onEdit: (app: JobApplication) => void;
  onStatusChange: (id: string, newStatus: string) => void;
  onDelete?: (id: string) => void;
}

export function getJobTrackerColumns({
  onEdit,
  onStatusChange,
  onDelete,
}: JobTrackerColumnsProps): ColumnDef<JobApplication>[] {
  return [
    {
      accessorKey: "company_name",
      header: "Perusahaan",
      cell: ({ row }) => {
        const item = row.original;
        return <div className="font-medium">{item.company_name}</div>;
      },
    },
    {
      accessorKey: "job_title",
      header: "Posisi",
    },
    {
      id: "location_type",
      header: "Lokasi & Tipe Pekerjaan",
      accessorFn: (row) =>
        `${row.work_type || ""} ${row.employment_type || ""} ${row.location || ""}`,
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="mt-1 flex flex-col gap-1 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-1">
              {item.work_type && <DynamicBadge label={item.work_type} />}
              {item.employment_type && (
                <DynamicBadge label={item.employment_type} />
              )}
            </div>
            <span className="max-w-[150px] truncate">
              {item.location || "-"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const item = row.original;
        return (
          <Select
            value={item.status}
            onValueChange={(val) =>
              val && onStatusChange(item.id, val as string)
            }
          >
            <SelectTrigger className="h-8 w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="Saved">Saved</SelectItem>
              <SelectItem value="Applied">Applied</SelectItem>
              <SelectItem value="Interviewing">Interviewing</SelectItem>
              <SelectItem value="Offered">Offered</SelectItem>
              <SelectItem value="Accepted">Accepted</SelectItem>
              <SelectItem value="Rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        );
      },
    },
    {
      accessorKey: "salary",
      header: "Gaji",
      cell: ({ row }) => {
        return <span>{formatSalaryRange(row.original.salary)}</span>;
      },
    },
    {
      accessorKey: "updated_at",
      header: "Terakhir Diperbarui",
      cell: ({ row }) => {
        return (
          <span className="text-muted-foreground">
            {dateFormatter.format(new Date(row.getValue("updated_at")))}
          </span>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <div className="flex justify-end gap-2">
            <Menu>
              <MenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                <IconDots />
              </MenuTrigger>
              <MenuPopup side="left" align="start">
                <MenuGroup>
                  <MenuGroupLabel>Actions</MenuGroupLabel>
                  <MenuItem onClick={() => onEdit(row.original)}>
                    <Edit2 className="h-4 w-4" />
                    <span>Edit</span>
                  </MenuItem>
                  {row.original.job_url && (
                    <MenuItem
                      render={
                        <Link
                          href={`${row.original.job_url}`}
                          target="_blank"
                        />
                      }
                    >
                      <IconExternalLink />
                      <span>View</span>
                    </MenuItem>
                  )}

                  <MenuSeparator />
                  <ConfirmDeleteDialog
                    onConfirm={() => onDelete?.(row.original.id)}
                    title="Hapus Pekerjaan ?"
                    description={`Apakah Anda yakin ingin menghapus pekerjaan ${row.original.job_title} di ${row.original.company_name}?`}
                    trigger={
                      <MenuItem variant="destructive" closeOnClick={false}>
                        <IconTrash className="h-4 w-4" />
                        <span>Delete</span>
                      </MenuItem>
                    }
                  />
                </MenuGroup>
              </MenuPopup>
            </Menu>
          </div>
        );
      },
    },
  ];
}
