"use client";

import React, { useEffect } from "react";
import { useProjectStore } from "@/store/project-store";
import { Folder, MoreHorizontal, Briefcase } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ProjectsOverview() {
  const { projects, fetchProjects, subscribeToRealtime, unsubscribeFromRealtime } = useProjectStore();

  useEffect(() => {
    fetchProjects();
    subscribeToRealtime();
    return () => {
      unsubscribeFromRealtime();
    };
  }, [fetchProjects, subscribeToRealtime, unsubscribeFromRealtime]);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center gap-3 pb-4">
        <div>
          <Briefcase className="size-5 text-primary" />
        </div>
        <h1 className="text-xl font-semibold">Projects</h1>
      </div>

      {projects.length === 0 ? (
        <div className="p-4 text-center text-sm text-muted-foreground italic">
          No projects available.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map((project) => (
            <Link key={project.id} href={`/dashboard/project/${project.id}`}>
              <div className="flex cursor-pointer flex-col justify-between rounded-lg border p-4 shadow-sm transition-colors hover:bg-muted/50">
                <div className="flex items-center gap-3 mb-2">
                  <Folder className="size-5 text-muted-foreground" />
                  <span className="font-medium text-foreground">{project.name}</span>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-muted-foreground">View details</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
