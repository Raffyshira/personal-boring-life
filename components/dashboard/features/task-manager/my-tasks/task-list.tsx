"use client";
import React, { useState } from "react";
import { Task } from "@/types/task";
import { TaskItem } from "./task-item";
import { AddTask } from "./add-task";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type TaskListProps = {
  title: string;
  status: "todo" | "in_progress" | "upcoming" | "completed";
  tasks: Task[];
  defaultExpanded?: boolean;
  badgeColor?: string;
  projectId?: string;
};
export function TaskList({
  title,
  status,
  tasks,
  defaultExpanded = true,
  badgeColor = "bg-primary text-primary-foreground",
  projectId,
}: TaskListProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  return (
    <div className="flex flex-col gap-2">
      <div
        className="group flex cursor-pointer items-center gap-3"
        onClick={() => setExpanded(!expanded)}
      >
        <button className="text-muted-foreground transition-colors group-hover:text-foreground">
          {expanded ? (
            <IconChevronUp className="size-4" />
          ) : (
            <IconChevronDown className="size-4" />
          )}
        </button>
        <Badge
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-semibold tracking-wider uppercase",
            badgeColor
          )}
        >
          {title}
        </Badge>
        <span className="text-xs font-medium text-muted-foreground">
          • {tasks.length} task{tasks.length !== 1 && "s"}
        </span>
      </div>
      {expanded && (
        <div className="mt-2 mb-6">
          <div className="overflow-hidden border-y bg-card">
            {tasks.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow className="border-b bg-muted/10">
                    <TableHead className="w-16"></TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="w-[100px] text-center">
                      Priority
                    </TableHead>
                    <TableHead className="w-[120px] text-right">
                      Due date
                    </TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TaskItem key={task.id} task={task} />
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-4 text-center text-sm text-muted-foreground italic">
                No tasks in this group.
              </div>
            )}
          </div>
          <AddTask defaultStatus={status} projectId={projectId} />
        </div>
      )}
    </div>
  );
}
