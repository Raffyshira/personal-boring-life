"use client";

import { useTransition } from "react";
import { JobApplication } from "@/types/job-tracker";
import { deleteJobApplication } from "@/app/actions/job-tracker";
import { toastManager } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import {
  IconBookmark,
  IconDots,
  IconEdit,
  IconExternalLink,
  IconTrash,
} from "@tabler/icons-react";
import Link from "next/link";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { ConfirmDeleteDialog } from "../../shared/confirm-delete-dialog";

export function JobTrackerActions({
  item,
  onEdit,
}: {
  item: JobApplication;
  onEdit: (item: JobApplication) => void;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div
      className="flex items-center gap-1"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <Menu>
        <MenuTrigger
          openOnHover
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            />
          }
        >
          <IconDots />
        </MenuTrigger>
        <MenuPopup side="right" align="start">
          <MenuGroup>
            <MenuGroupLabel>Actions</MenuGroupLabel>
            <MenuItem
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(item);
              }}
            >
              <IconEdit aria-hidden="true" />
              <span>Edit</span>
            </MenuItem>
            {item.job_url && (
              <MenuItem
                render={
                  <Link
                    href={`${item.job_url}`}
                    target="_blank"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                  />
                }
              >
                <IconExternalLink aria-hidden="true" />
                <span>View</span>
              </MenuItem>
            )}
            <MenuItem
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              <IconBookmark aria-hidden="true" />
              <span>Saved</span>
            </MenuItem>

            <MenuSeparator />
            <ConfirmDeleteDialog
              title="Hapus Lamaran?"
              description={`Apakah kamu yakin ingin menghapus lamaran untuk ${item.company_name}?`}
              onConfirm={() => {
                startTransition(async () => {
                  try {
                    await deleteJobApplication(item.id);
                    toastManager.add({
                      type: "success",
                      title: "Lamaran berhasil dihapus",
                    });
                  } catch (error) {
                    toastManager.add({
                      type: "error",
                      title: "Gagal menghapus lamaran",
                    });
                  }
                });
              }}
              isDeleting={isPending}
              trigger={
                <MenuItem
                  variant="destructive"
                  closeOnClick={false}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <IconTrash aria-hidden="true" />
                  <span>Delete</span>
                </MenuItem>
              }
            />
          </MenuGroup>
        </MenuPopup>
      </Menu>
    </div>
  );
}
