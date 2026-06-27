"use client";

import React, { useEffect } from "react";
import { useTaskStore } from "@/store/task-store";
import { TaskList } from "@/components/dashboard/features/task-manager/my-tasks/task-list";
import { IconClipboardList } from "@tabler/icons-react";
import { Spinner } from "@/components/ui/spinner";

export function TasksView() {
  const {
    tasks,
    isLoading,
    fetchTasks,
    subscribeToRealtime,
    unsubscribeFromRealtime,
  } = useTaskStore();

  useEffect(() => {
    fetchTasks();
    subscribeToRealtime();

    return () => {
      unsubscribeFromRealtime();
    };
  }, [fetchTasks, subscribeToRealtime, unsubscribeFromRealtime]);

  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const todoTasks = tasks.filter((t) => t.status === "todo");
  const upcomingTasks = tasks.filter((t) => t.status === "upcoming");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  return (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <div className="flex items-center gap-3 pb-4">
        <div>
          <IconClipboardList className="size-5 text-primary" />
        </div>
        <h1 className="text-xl font-semibold">My Tasks</h1>
      </div>

      {isLoading && tasks.length === 0 ? (
        <div className="flex items-center justify-center gap-2 p-12">
          <Spinner />
          <span className="text-sm text-foreground">Loading Tasks...</span>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <TaskList
            title="In Progress"
            status="in_progress"
            tasks={inProgressTasks}
            badgeColor="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
          />

          <TaskList
            title="To Do"
            status="todo"
            tasks={todoTasks}
            badgeColor="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
          />

          <TaskList
            title="Upcoming"
            status="upcoming"
            tasks={upcomingTasks}
            badgeColor="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
          />

          <TaskList
            title="Completed"
            status="completed"
            tasks={completedTasks}
            defaultExpanded={false}
            badgeColor="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
          />
        </div>
      )}
    </div>
  );
}
