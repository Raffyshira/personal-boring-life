"use client";

import React, { useState } from "react";
import { useTaskStore } from "@/store/task-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectPopup,
} from "@/components/ui/select";
import { IconPlus, IconX } from "@tabler/icons-react";

type AddTaskProps = {
  defaultStatus?: "todo" | "in_progress" | "upcoming" | "completed";
  projectId?: string;
};

export function AddTask({ defaultStatus = "todo", projectId }: AddTaskProps) {
  const { createTask } = useTaskStore();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState<"low" | "normal" | "high">("normal");

  const handleSave = async () => {
    if (!name.trim()) return;

    await createTask({
      name: name.trim(),
      status: defaultStatus,
      priority,
      project_id: projectId,
      all_day: false,
      is_priority: false,
    });

    setName("");
    setPriority("normal");
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="mt-2 w-full justify-start text-muted-foreground hover:text-foreground"
        onClick={() => setIsEditing(true)}
      >
        <IconPlus className="mr-2 size-4" />
        Add task
      </Button>
    );
  }

  return (
    <div className="mt-2 flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm">
      <Input
        autoFocus
        placeholder="Task name..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSave();
          if (e.key === "Escape") setIsEditing(false);
        }}
      />
      <div className="flex items-center justify-between">
        <Select value={priority} onValueChange={(val: any) => setPriority(val)}>
          <SelectTrigger className="h-8 w-[120px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectPopup alignItemWithTrigger={false}>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectPopup>
        </Select>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(false)}
            className="h-8 px-2"
          >
            <IconX className="size-4 text-muted-foreground" />
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!name.trim()}
            className="h-8"
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
