"use client";

import React, { useEffect } from "react";
import { useTaskStore } from "@/store/task-store";
import { useProjectStore } from "@/store/project-store";
import { TasksDataTable } from "@/components/dashboard/features/task-manager/my-tasks/tasks-table/tasks-data-table";
import { TasksOverview } from "@/components/dashboard/views/tasks-overview-view";
import TaskDetailSheet from "@/components/dashboard/features/task-manager/my-tasks/shared/task-detail-sheet";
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
  const { tasks, isLoading: isTasksLoading, fetchTasks } = useTaskStore();

  const { projects } = useProjectStore();

  useEffect(() => {
    fetchTasks();

    const handleFocus = () => fetchTasks();
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchTasks]);

  const project = projects.find((p) => p.id === projectId);
  const projectTasks = tasks.filter((t) => t.project_id === projectId);
  const [selectedTask, setSelectedTask] = React.useState<any | null>(null);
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
            <TasksOverview
              tasks={projectTasks as any}
              onTaskClick={(t) => setSelectedTask(t)}
            />
          </TabsContent>

          <TabsContent value="list" className="mt-0">
            <TasksDataTable tasks={projectTasks} projectId={projectId} />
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

      {selectedTask && (
        <TaskDetailSheet
          open={!!selectedTask}
          onOpenChange={(o) => !o && setSelectedTask(null)}
          task={selectedTask}
        />
      )}
    </div>
  );
}
