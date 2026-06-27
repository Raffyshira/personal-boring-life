"use client";

import { useState, useEffect, useTransition } from "react";
import { JobTask } from "@/types/job-tracker";
import { getJobTasks, createJobTask, updateJobTask, deleteJobTask } from "@/app/actions/job-tracker";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toastManager } from "@/components/ui/toast";

interface JobTrackerTasksProps {
  jobId: string;
}

export function JobTrackerTasks({ jobId }: JobTrackerTasksProps) {
  const [tasks, setTasks] = useState<JobTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    fetchTasks();
  }, [jobId]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await getJobTasks(jobId);
      setTasks(data || []);
    } catch (error) {
      toastManager.add({ type: "error", title: "Failed to load tasks" });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTask();
    }
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;

    startTransition(async () => {
      try {
        const newTask = await createJobTask(jobId, { title: newTaskTitle.trim(), is_completed: false });
        setTasks((prev) => [...prev, newTask]);
        setNewTaskTitle("");
      } catch (error) {
        toastManager.add({ type: "error", title: "Failed to add task" });
      }
    });
  };

  const handleToggleTask = (task: JobTask, checked: boolean) => {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_completed: checked } : t))
    );

    startTransition(async () => {
      try {
        await updateJobTask(task.id, { is_completed: checked });
      } catch (error) {
        // Revert on error
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? { ...t, is_completed: !checked } : t))
        );
        toastManager.add({ type: "error", title: "Failed to update task" });
      }
    });
  };

  const handleDeleteTask = (taskId: string) => {
    startTransition(async () => {
      try {
        await deleteJobTask(taskId);
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      } catch (error) {
        toastManager.add({ type: "error", title: "Failed to delete task" });
      }
    });
  };

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const completedCount = tasks.filter((t) => t.is_completed).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">To-Do List</h3>
        <span className="text-xs text-muted-foreground">
          {completedCount} / {tasks.length} completed
        </span>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Add a new task (e.g., Send follow up email)"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isPending}
        />
        <Button type="button" size="icon" onClick={handleAddTask} disabled={isPending || !newTaskTitle.trim()}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-2 mt-4">
        {tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No tasks yet. Add one above!
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`flex items-center justify-between gap-3 p-3 rounded-lg border ${
                task.is_completed ? "bg-muted/50" : "bg-background"
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <Checkbox
                  checked={task.is_completed}
                  onCheckedChange={(checked) => handleToggleTask(task, checked === true)}
                  disabled={isPending}
                />
                <span
                  className={`text-sm truncate ${
                    task.is_completed ? "line-through text-muted-foreground" : ""
                  }`}
                >
                  {task.title}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => handleDeleteTask(task.id)}
                disabled={isPending}
                className="shrink-0 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
