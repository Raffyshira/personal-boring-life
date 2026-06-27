"use client";

import React, { useEffect } from "react";
import { useTaskStore } from "@/store/task-store";
import { useProjectStore } from "@/store/project-store";
import { TaskList } from "@/components/dashboard/features/task-manager/my-tasks/task-list";
import { Folder } from "lucide-react";
import {
  IconCalendarEvent,
  IconLayoutDashboard,
  IconLayoutKanban,
  IconList,
  IconStar,
  IconStarFilled,
} from "@tabler/icons-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export function ProjectView({ projectId }: { projectId: string }) {
  const {
    tasks,
    isLoading: isTasksLoading,
    fetchTasks,
    subscribeToRealtime: subscribeTasks,
    unsubscribeFromRealtime: unsubscribeTasks,
  } = useTaskStore();

  const { projects } = useProjectStore();

  useEffect(() => {
    fetchTasks();
    subscribeTasks();

    return () => {
      unsubscribeTasks();
    };
  }, [fetchTasks, subscribeTasks, unsubscribeTasks]);

  const project = projects.find((p) => p.id === projectId);
  const projectTasks = tasks.filter((t) => t.project_id === projectId);

  const inProgressTasks = projectTasks.filter(
    (t) => t.status === "in_progress"
  );
  const todoTasks = projectTasks.filter((t) => t.status === "todo");
  const upcomingTasks = projectTasks.filter((t) => t.status === "upcoming");
  const completedTasks = projectTasks.filter((t) => t.status === "completed");

  return (
    <div className="flex w-full max-w-full flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-green-200">
          <IconCalendarEvent className="size-5" />
        </div>
        <h1 className="text-xl font-semibold">{project?.name || "Project"}</h1>
      </div>

      {isTasksLoading && tasks.length === 0 ? (
        <div className="flex items-center justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
        </div>
      ) : (
        <Tabs defaultValue="list" className="w-full">
          <TabsList className="mb-4" variant="underline">
            <TabsTrigger value="overview">
              <IconLayoutDashboard aria-hidden="true" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="list">
              <IconList aria-hidden="true" />
              <span>List</span>
            </TabsTrigger>
            <TabsTrigger value="kanban">
              <IconLayoutKanban aria-hidden="true" />
              <span>Kanban</span>
            </TabsTrigger>
            <TabsTrigger value="calendar">
              <IconCalendarEvent aria-hidden="true" />
              <span>Calendar</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-0">
            <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground italic">
              Overview dashboard coming soon.
            </div>
          </TabsContent>

          <TabsContent value="list" className="mt-0">
            <div className="flex flex-col gap-6">
              <TaskList
                title="In Progress"
                status="in_progress"
                tasks={inProgressTasks}
                projectId={projectId}
                badgeColor="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
              />

              <TaskList
                title="To Do"
                status="todo"
                tasks={todoTasks}
                projectId={projectId}
                badgeColor="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
              />

              <TaskList
                title="Upcoming"
                status="upcoming"
                tasks={upcomingTasks}
                projectId={projectId}
                badgeColor="bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
              />

              <TaskList
                title="Completed"
                status="completed"
                tasks={completedTasks}
                projectId={projectId}
                defaultExpanded={false}
                badgeColor="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
              />
            </div>
          </TabsContent>

          <TabsContent value="kanban" className="mt-0">
            <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground italic">
              Kanban board coming soon.
            </div>
          </TabsContent>

          <TabsContent value="calendar" className="mt-0">
            <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground italic">
              Kanban board coming soon.
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
