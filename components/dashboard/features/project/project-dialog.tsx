"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProjectStore } from "@/store/project-store";
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
} from "@/components/dashboard/shared/responsive-dialog";

export function ProjectDialog() {
  const [name, setName] = useState("");
  const { createProject, setDialogOpen, isDialogOpen } = useProjectStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await createProject({ name: name.trim() });
      setDialogOpen(false);
      setName("");
    } catch (error) {
      console.error("Failed to create project:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ResponsiveDialog
      open={isDialogOpen}
      onOpenChange={setDialogOpen}
      title="Create New Project"
      description="Add a new project to organize your tasks."
      onSubmit={handleSubmit}
      className="sm:max-w-[425px]"
      panelClassName="p-4 md:p-6"
      footer={
        <>
          <ResponsiveDialogClose
            render={
              <Button
                variant="outline"
                type="button"
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
            }
          />
          <Button
            type="submit"
            disabled={isSubmitting || !name.trim()}
            className="w-full sm:w-auto"
          >
            {isSubmitting ? "Creating..." : "Create Project"}
          </Button>
        </>
      }
    >
      <div className="grid gap-2 py-4 md:py-0">
        <Label htmlFor="name">Project Name</Label>
        <Input
          id="name"
          placeholder="e.g. Marketing Campaign"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isSubmitting}
        />
      </div>
    </ResponsiveDialog>
  );
}
