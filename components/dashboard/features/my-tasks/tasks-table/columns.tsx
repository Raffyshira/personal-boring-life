"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { TaskWithRelations } from "@/types/task";
import { useTaskStore } from "@/store/task-store";
import { useProjectStore } from "@/store/project-store";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuCheckboxItem,
  MenuTrigger,
  MenuGroup,
  MenuGroupLabel,
} from "@/components/ui/menu";
import {
  IconDots,
  IconPencil,
  IconTrash,
  IconCheck,
  IconBoltFilled,
  IconCalendar,
  IconChevronDown,
  IconFileDescription,
  IconLabelImportantFilled,
  IconExternalLink,
} from "@tabler/icons-react";
import { TaskDialog } from "../shared/task-dialog";
import TaskDetailSheet from "../shared/task-detail-sheet";
import { ConfirmDeleteDialog } from "@/components/dashboard/shared/confirm-delete-dialog";
import { getPriorityColor, getStatusColor } from "@/lib/get-status-color";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { toastManager } from "@/components/ui/toast";

export const formatDueDate = (dateString?: string | null) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  const diffTime = date.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays === 0)
    return (
      <span className="font-medium text-red-500">
        Today,{" "}
        {today.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </span>
    );
  if (diffDays === 1) return "Tomorrow";
  if (diffDays < 0)
    return (
      <span className="text-red-500">{Math.abs(diffDays)} days overdue</span>
    );
  return `${diffDays} days left`;
};

const ProjectCell = ({ row }: { row: any }) => {
  const task = row.original;
  const { projects } = useProjectStore();
  const project = projects.find((p) => p.id === task.project_id);

  if (!project) return <span className="text-muted-foreground">-</span>;

  return (
    <Badge variant="outline" className="font-normal text-muted-foreground border-dashed bg-muted/50">
      {project.name}
    </Badge>
  );
};

const StatusCell = ({ row }: { row: any }) => {
  const task = row.original;
  const { updateTask } = useTaskStore();

  const formatStatus = (status: string) => {
    return status
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  return (
    <div className="flex items-center">
      <Menu>
        <MenuTrigger
          render={
            <button
              className={cn(
                "group h-7 rounded-md px-2 text-xs",
                getStatusColor(task.status)
              )}
            >
              <div className="flex items-center gap-1">
                {formatStatus(task.status)}
                <IconChevronDown className="ml-auto size-3 transition-transform duration-200 group-data-popup-open:rotate-180" />
              </div>
            </button>
          }
        />
        <MenuPopup align="start" className="w-[150px]">
          <MenuGroup>
            <MenuGroupLabel>Change Status</MenuGroupLabel>
            <MenuItem
              onClick={() => updateTask(task.id, { status: "todo" })}
              closeOnClick
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className="mr-2 h-2 w-2 rounded-full bg-blue-500" />
                To Do
              </div>
              {task.status === "todo" && (
                <IconCheck className="ml-auto size-4" />
              )}
            </MenuItem>
            <MenuItem
              onClick={() => updateTask(task.id, { status: "in_progress" })}
              closeOnClick
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className="mr-2 h-2 w-2 rounded-full bg-emerald-500" />
                In Progress
              </div>
              {task.status === "in_progress" && (
                <IconCheck className="ml-auto size-4" />
              )}
            </MenuItem>
            <MenuItem
              onClick={() => updateTask(task.id, { status: "upcoming" })}
              closeOnClick
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className="mr-2 h-2 w-2 rounded-full bg-amber-500" />
                Upcoming
              </div>
              {task.status === "upcoming" && (
                <IconCheck className="ml-auto size-4" />
              )}
            </MenuItem>
            <MenuItem
              onClick={() => updateTask(task.id, { status: "completed" })}
              closeOnClick
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <div className="mr-2 h-2 w-2 rounded-full bg-gray-500" />
                Completed
              </div>
              {task.status === "completed" && (
                <IconCheck className="ml-auto size-4" />
              )}
            </MenuItem>
          </MenuGroup>
        </MenuPopup>
      </Menu>
    </div>
  );
};

const ActionCell = ({ row }: { row: any }) => {
  const task = row.original;
  const { updateTask, deleteTask } = useTaskStore();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const isCompleted = task.status === "completed";

  const handleToggleComplete = async (checked: boolean) => {
    const newStatus = checked ? "completed" : "todo";
    await updateTask(task.id, { status: newStatus });
  };

  return (
    <div className="flex items-center justify-center">
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <IconDots className="size-4 text-muted-foreground" />
        </MenuTrigger>
        <MenuPopup align="end">
          <MenuGroup>
            <MenuGroupLabel>Actions</MenuGroupLabel>
            <MenuItem onClick={() => setIsEditDialogOpen(true)}>
              <IconPencil aria-hidden="true" className="mr-2" /> Edit Task
            </MenuItem>
            <MenuItem onClick={() => setIsDetailSheetOpen(true)}>
              <IconFileDescription aria-hidden="true" className="mr-2" />
              Task Details
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuCheckboxItem
            checked={isCompleted}
            onCheckedChange={handleToggleComplete}
            variant="switch"
          >
            Mark as complete
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuItem
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <IconTrash aria-hidden="true" className="mr-2" /> Delete
          </MenuItem>
        </MenuPopup>
      </Menu>
      <TaskDialog
        task={task}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
      <TaskDetailSheet
        open={isDetailSheetOpen}
        onOpenChange={setIsDetailSheetOpen}
        task={task}
        onEdit={() => setIsEditDialogOpen(true)}
      />
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        title="Hapus Task?"
        description={`Anda yakin ingin menghapus task "${task?.name}"?`}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={async () => {
          await deleteTask(task.id);
          toastManager.add({ title: "Task deleted successfully" });
          setIsDeleteDialogOpen(false);
        }}
      />
    </div>
  );
};

export const columns: ColumnDef<TaskWithRelations>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex h-full items-center justify-center pr-3">
        <Checkbox
          aria-label="Select all rows"
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={
            table.getIsSomePageRowsSelected() &&
            !table.getIsAllPageRowsSelected()
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex h-full items-center justify-center pr-3">
        <Checkbox
          aria-label="Select row"
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      </div>
    ),
    enableSorting: false,
    size: 35,
  },
  {
    accessorKey: "name",
    header: "Name",
    size: 220,
    cell: ({ row }) => {
      const task = row.original;
      const isCompleted = task.status === "completed";

      const subTasks = task.sub_tasks || [];
      const completedSubTasks = subTasks.filter((st) => st.is_completed).length;
      const hasSubTasks = subTasks.length > 0;
      const labels = task.task_labels?.map((tl) => tl.labels) || [];

      return (
        <div className="flex flex-col gap-1 py-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "truncate text-sm font-medium transition-all",
                isCompleted && "text-muted-foreground line-through"
              )}
              title={task.name}
            >
              {task.name}
            </span>
            {labels.length > 0 && (
              <div className="flex gap-1">
                {labels.map((l) => (
                  <Tooltip key={l.id}>
                    <TooltipTrigger
                      render={
                        <div
                          className={cn(
                            "size-2 rounded-full shadow-sm",
                            l.color
                          )}
                        />
                      }
                    />
                    <TooltipPopup>{l.name}</TooltipPopup>
                  </Tooltip>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            {hasSubTasks && (
              <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                <div className="flex items-center justify-center rounded bg-muted/50 p-0.5 px-1">
                  <IconCheck className="mr-0.5 size-3" />
                  <span>
                    Sub Task {completedSubTasks}/{subTasks.length}
                  </span>
                </div>
              </div>
            )}
            {task.link && (
              <a
                href={task.link}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 rounded bg-muted/50 px-1 py-0.5 text-[10px] text-blue-500 hover:bg-muted hover:underline"
              >
                <IconExternalLink className="size-3" />
                Link
              </a>
            )}
          </div>
        </div>
      );
    },
  },
  {
    id: "status",
    header: () => (
      <div className="flex items-center gap-2">
        <IconBoltFilled className="size-4" aria-hidden="true" />
        Status
      </div>
    ),
    size: 180,
    enableSorting: false,
    cell: ({ row }) => <StatusCell row={row} />,
  },
  {
    accessorKey: "priority",
    header: () => (
      <div className="flex items-center gap-2">
        <IconLabelImportantFilled className="size-4" aria-hidden="true" />
        Priority
      </div>
    ),
    size: 180,
    cell: ({ row }) => {
      const task = row.original;
      return (
        <Badge variant="outline" className="capitalize">
          <span
            aria-hidden="true"
            className={`size-1.5 rounded-full ${getPriorityColor(task.priority)}`}
          />
          {task.priority}
        </Badge>
      );
    },
  },
  {
    accessorKey: "due_date",
    header: () => (
      <div className="flex items-center gap-2">
        <IconCalendar className="size-4" aria-hidden="true" />
        Deadline
      </div>
    ),
    size: 220,
    cell: ({ row }) => {
      const task = row.original;
      return (
        <div className="text-muted-foreground">
          {task.due_date ? formatDueDate(task.due_date) : "-"}
        </div>
      );
    },
  },
  {
    id: "project",
    header: "Project",
    size: 150,
    enableSorting: false,
    cell: ({ row }) => <ProjectCell row={row} />,
  },
  {
    id: "actions",
    header: "",
    size: 28,
    enableSorting: false,
    cell: ({ row }) => <ActionCell row={row} />,
  },
];
