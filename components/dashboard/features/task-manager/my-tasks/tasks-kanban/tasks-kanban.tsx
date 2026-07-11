"use client";

import TaskDetailSheet from "../shared/task-detail-sheet";
import { TaskDialog } from "../shared/task-dialog";
import { AddTask } from "./add-task";
import { TaskWithRelations } from "@/types/task";
import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/ui/kanban";
import { useTaskStore } from "@/store/task-store";
import { useEffect, useState, useTransition } from "react";
import { IconCalendar, IconCheck, IconExternalLink } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { getPriorityColor } from "@/lib/get-status-color";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const kanbanColumns = [
  { id: "todo", name: "To Do", color: "#3B82F6" },
  { id: "in_progress", name: "In Progress", color: "#F59E0B" },
  { id: "upcoming", name: "Upcoming", color: "#8B5CF6" },
  { id: "completed", name: "Completed", color: "#10B981" },
];

export function TaskKanban({ tasks }: { tasks: TaskWithRelations[] }) {
  const { updateTask } = useTaskStore();
  const [items, setItems] = useState(() =>
    tasks.map((t) => ({
      ...t,
      column: t.status,
    }))
  );
  const [isPending, startTransition] = useTransition();
  const [selectedTask, setSelectedTask] = useState<TaskWithRelations | null>(
    null
  );
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    setItems(
      tasks.map((t) => ({
        ...t,
        column: t.status,
      }))
    );
  }, [tasks]);

  const handleDataChange = (newItems: any[]) => {
    const updated = newItems.map((item) => {
      const original = tasks.find((t) => t.id === item.id);
      if (original && original.status !== item.column) {
        return { ...item, status: item.column };
      }
      return item;
    });
    setItems(updated);
  };

  const handleDragEnd = (event: any) => {
    const { active } = event;
    if (!active) return;

    const currentItem = items.find((i) => i.id === active.id);
    const originalItem = tasks.find((t) => t.id === active.id);

    if (
      currentItem &&
      originalItem &&
      currentItem.column !== originalItem.status
    ) {
      startTransition(async () => {
        try {
          await updateTask(currentItem.id, {
            status: currentItem.column as any,
          });
        } catch (error) {
          console.error("Failed to update status:", error);
          setItems(
            tasks.map((t) => ({
              ...t,
              column: t.status,
            }))
          );
        }
      });
    }
  };

  return (
    <div className="flex min-h-[500px]">
      <KanbanProvider
        columns={kanbanColumns}
        data={items}
        onDataChange={handleDataChange}
        onDragEnd={handleDragEnd}
        className="flex flex-col md:grid md:size-full md:auto-cols-fr md:grid-flow-col"
      >
        {(column) => (
          <KanbanBoard
            className="rounded-xl border border-border bg-muted/40"
            id={column.id}
            key={column.id}
          >
            <KanbanHeader className="border-b bg-background/50 px-3 py-2.5 backdrop-blur-sm">
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: column.color }}
                  />
                  <span className="text-sm font-semibold">{column.name}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {items.filter((i) => i.column === column.id).length}
                  </span>
                </div>
              </div>
            </KanbanHeader>
            <div className="flex min-h-0 flex-1 flex-col">
              <KanbanCards id={column.id} className="flex-1 gap-2 p-2">
                {(item: any) => {
                  const task = item as TaskWithRelations;
                  const subTasks = task.sub_tasks || [];
                  const completedSubTasks = subTasks.filter(
                    (st) => st.is_completed
                  ).length;
                  const hasSubTasks = subTasks.length > 0;
                  const isCompleted = task.status === "completed";

                  return (
                    <KanbanCard
                      column={column.id}
                      id={task.id}
                      key={task.id}
                      name={task.name}
                      onClick={() => {
                        setSelectedTask(task);
                        setIsDetailOpen(true);
                      }}
                      className={cn(
                        "group relative overflow-hidden rounded-xl border p-3.5 shadow-sm transition-all before:rounded-xl hover:border-foreground/20",
                        !task.color && "border-border bg-card",
                        task.color === "sky" &&
                          "border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-transparent to-transparent",
                        task.color === "amber" &&
                          "border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent",
                        task.color === "violet" &&
                          "border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-transparent to-transparent",
                        task.color === "emerald" &&
                          "border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent",
                        task.color === "rose" &&
                          "border-rose-500/20 bg-gradient-to-br from-rose-500/10 via-transparent to-transparent",
                        task.color === "orange" &&
                          "border-orange-500/20 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent"
                      )}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <Badge className="w-fit" variant="outline">
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                getPriorityColor(task.priority)
                              )}
                            />
                            <span className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                              {task.priority}
                            </span>
                          </Badge>
                          {task.link && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              render={
                                <a
                                  href={task.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                />
                              }
                            >
                              <IconExternalLink className="size-3" />
                            </Button>
                          )}
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "min-w-0 flex-1 truncate text-sm leading-tight font-semibold",
                              isCompleted &&
                                "text-muted-foreground line-through"
                            )}
                          >
                            {task.name}
                          </span>
                        </div>

                        {task.description && (
                          <p className="m-0 line-clamp-2 text-xs text-muted-foreground">
                            {task.description}
                          </p>
                        )}

                        {hasSubTasks && (
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                            <IconCheck className="size-3.5" />
                            <span>
                              {completedSubTasks}/{subTasks.length} subtasks
                            </span>
                          </div>
                        )}

                        <div className="mt-1 flex items-center justify-between gap-2">
                          {task.task_labels && task.task_labels.length > 0 && (
                            <div className="mt-1 flex flex-wrap items-center gap-1">
                              {task.task_labels.map(({ labels: label }) => (
                                <Badge
                                  key={label.id}
                                  className={cn(
                                    "rounded-sm px-1.5 py-0.5 text-[9px] leading-none font-medium text-white",
                                    label.color
                                  )}
                                >
                                  {label.name}
                                </Badge>
                              ))}
                            </div>
                          )}
                          {task.due_date && (
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <IconCalendar className="size-3" />
                              <span>
                                {new Date(task.due_date).toLocaleDateString(
                                  "id-ID",
                                  { day: "numeric", month: "short" }
                                )}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </KanbanCard>
                  );
                }}
              </KanbanCards>
              <div className="px-2 pb-2">
                <AddTask
                  defaultStatus={
                    column.id as
                      | "todo"
                      | "in_progress"
                      | "upcoming"
                      | "completed"
                  }
                />
              </div>
            </div>
          </KanbanBoard>
        )}
      </KanbanProvider>
      <TaskDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        task={selectedTask || undefined}
      />
      {selectedTask && (
        <TaskDetailSheet
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          task={selectedTask}
          onEdit={() => setIsEditOpen(true)}
        />
      )}
    </div>
  );
}
