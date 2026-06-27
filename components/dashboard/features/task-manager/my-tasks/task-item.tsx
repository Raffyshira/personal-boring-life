"use client";
import React, { useState } from "react";
import { Task } from "@/types/task";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  IconChevronDown,
  IconChevronRight,
  IconDots,
  IconPencil,
  IconTrash,
  IconCheck,
} from "@tabler/icons-react";
import { useTaskStore } from "@/store/task-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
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

import { TaskDialog } from "./task-dialog";

type TaskItemProps = {
  task: Task;
};
export function TaskItem({ task }: TaskItemProps) {
  const { updateTask, deleteTask } = useTaskStore();
  const [expanded, setExpanded] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const handleToggleComplete = async (checked: boolean) => {
    const newStatus = checked ? "completed" : "todo";
    await updateTask(task.id, { status: newStatus });
  };
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-200";
      case "normal":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 hover:bg-blue-200";
      case "low":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-200";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200";
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case "todo":
        return "bg-blue-100 border-blue-200 dark:bg-blue-900/40 dark:border-blue-800";
      case "in_progress":
        return "bg-emerald-100 border-emerald-200 dark:bg-emerald-900/40 dark:border-emerald-800";
      case "upcoming":
        return "bg-amber-100 border-amber-200 dark:bg-amber-900/40 dark:border-amber-800";
      case "completed":
        return "bg-gray-100 border-gray-200 dark:bg-gray-800 dark:border-gray-700";
      default:
        return "bg-gray-100 border-gray-200";
    }
  };
  const formatDueDate = (dateString?: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0)
      return <span className="font-medium text-red-500">Today</span>;
    if (diffDays === 1) return "Tomorrow";
    if (diffDays < 0)
      return (
        <span className="text-red-500">{Math.abs(diffDays)} days overdue</span>
      );
    return `${diffDays} days left`;
  };
  const isCompleted = task.status === "completed";
  return (
    <>
      <TableRow className="group border-b transition-colors hover:bg-muted/30">
        <TableCell className="w-16">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex w-4 shrink-0 justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              {expanded ? (
                <IconChevronDown className="size-4" />
              ) : (
                <IconChevronRight className="size-4" />
              )}
            </button>

            <div className="flex w-4 justify-center">
              <Menu>
                <MenuTrigger
                  className="flex h-4 w-4 items-center justify-center rounded hover:bg-muted focus:outline-none"
                  nativeButton={false}
                  render={
                    <div
                      className={cn(
                        "h-3 w-3 rounded border",
                        getStatusColor(task.status)
                      )}
                    />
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
                      onClick={() =>
                        updateTask(task.id, { status: "in_progress" })
                      }
                      closeOnClick
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="mr-2 h-2 w-2 rounded-full bg-emerald-500" />{" "}
                        In Progress
                      </div>

                      {task.status === "in_progress" && (
                        <IconCheck className="ml-auto size-4" />
                      )}
                    </MenuItem>
                    <MenuItem
                      onClick={() =>
                        updateTask(task.id, { status: "upcoming" })
                      }
                      closeOnClick
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="mr-2 h-2 w-2 rounded-full bg-amber-500" />{" "}
                        Upcoming
                      </div>

                      {task.status === "upcoming" && (
                        <IconCheck className="ml-auto size-4" />
                      )}
                    </MenuItem>
                    <MenuItem
                      onClick={() =>
                        updateTask(task.id, { status: "completed" })
                      }
                      closeOnClick
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div className="mr-2 h-2 w-2 rounded-full bg-gray-500" />{" "}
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
          </div>
        </TableCell>

        <TableCell>
          <span
            className={cn(
              "text-sm font-medium transition-all",
              isCompleted && "text-muted-foreground line-through"
            )}
            title={task.name}
          >
            {task.name}
          </span>
        </TableCell>

        <TableCell className="w-[100px] text-center">
          <Badge
            variant="secondary"
            className={cn(
              "border-0 px-2 py-0.5 capitalize shadow-none",
              getPriorityColor(task.priority)
            )}
          >
            {task.priority}
          </Badge>
        </TableCell>

        <TableCell className="w-[120px] text-right text-muted-foreground">
          {task.due_date ? formatDueDate(task.due_date) : "-"}
        </TableCell>

        <TableCell className="w-12 text-right">
          <Menu>
            <MenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
              <IconDots className="size-4 text-muted-foreground" />
            </MenuTrigger>
            <MenuPopup align="end">
              <MenuGroup>
                <MenuGroupLabel>Actions</MenuGroupLabel>
                <MenuItem onClick={() => setIsEditDialogOpen(true)}>
                  <IconPencil className="mr-2" /> Edit Task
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
                onClick={() => deleteTask(task.id)}
              >
                <IconTrash className="mr-2" /> Delete
              </MenuItem>
            </MenuPopup>
          </Menu>
        </TableCell>
      </TableRow>

      {expanded && (
        <TableRow className="border-0 bg-muted/5 hover:bg-transparent">
          <TableCell colSpan={5} className="pt-2 pr-4 pb-4 pl-[4.5rem]">
            <div className="animate-in text-sm text-muted-foreground transition-[height] ease-in-out fade-in-20 slide-in-from-top-1">
              {task.description ? (
                <p className="whitespace-pre-wrap">{task.description}</p>
              ) : (
                <p className="italic opacity-50">No description provided.</p>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}

      <TaskDialog
        task={task}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
    </>
  );
}
