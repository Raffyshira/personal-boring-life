"use client";

import { useEffect, useState } from "react";
import { useTaskStore } from "@/store/task-store";
import { TasksOverview } from "@/components/dashboard/views/tasks-overview-view";
import TaskDetailSheet from "@/components/dashboard/features/task-manager/my-tasks/shared/task-detail-sheet";
import { TaskWithRelations } from "@/types/task";

export default function TasksOverviewPage() {
  const { tasks, fetchTasks } = useTaskStore();
  const [selected, setSelected] = useState<TaskWithRelations | null>(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className="p-4">
      <TasksOverview
        tasks={tasks as any}
        onTaskClick={(t) => setSelected(t as TaskWithRelations)}
      />
      {selected && (
        <TaskDetailSheet
          open={!!selected}
          onOpenChange={(o) => !o && setSelected(null)}
          task={selected}
        />
      )}
    </div>
  );
}
