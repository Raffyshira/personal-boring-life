"use client";

import React, { useState, useEffect } from "react";
import { JobApplication } from "@/types/job-tracker";
import JobTrackerTable from "@/components/dashboard/features/job-tracker/jobtracker-table";
import JobTrackerKanban from "@/components/dashboard/features/job-tracker/jobtracker-kanban";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { LayoutGrid, List } from "lucide-react";

import { Frame, FramePanel } from "@/components/ui/frame";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { JobTrackerFormSheet } from "@/components/dashboard/features/job-tracker/jobtracker-form-sheet";
import { useMediaQuery } from "@/hooks/use-media-query";

type JobTrackerViewProps = {
  applications: JobApplication[];
};

export function JobTrackerView({ applications }: JobTrackerViewProps) {
  const [activeTab, setActiveTab] = useState("table");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isMobile = useMediaQuery("max-md");

  // Force table view on mobile
  useEffect(() => {
    if (isMobile && activeTab === "kanban") {
      setActiveTab("table");
    }
  }, [isMobile, activeTab]);

  return (
    <Frame>
      <div className="flex h-full flex-1 flex-col gap-4">
        <FramePanel className="flex h-full flex-1 flex-col">
          <div className="mb-4 flex w-full items-center justify-between">
            <div className="flex w-full flex-col gap-1">
              <h1 className="text-2xl leading-tight font-semibold">
                Job Tracker
              </h1>
              <p className="text-base text-muted-foreground">
                Pantau dan kelola proses lamaran kerjamu di sini.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Tabs
                defaultValue="table"
                value={activeTab}
                onValueChange={setActiveTab as any}
              >
                <TabsList variant="default" className="hidden sm:flex">
                  <TabsTab value="table" className="gap-2">
                    <List className="h-4 w-4" />
                    Table
                  </TabsTab>
                  <TabsTab value="kanban" className="gap-2">
                    <LayoutGrid className="h-4 w-4" />
                    Kanban
                  </TabsTab>
                </TabsList>
              </Tabs>

              <Button
                onClick={() => setIsSheetOpen(true)}
                className="gap-2"
                size={isMobile ? "icon-sm" : "default"}
                variant={isMobile ? "outline" : "default"}
              >
                <Plus className="size-4" />
                <span className={isMobile ? "hidden" : ""}>
                  Add Application
                </span>
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeTab === "table" || isMobile ? (
              <JobTrackerTable initialData={applications} />
            ) : (
              <JobTrackerKanban initialData={applications} />
            )}
          </div>
        </FramePanel>
      </div>

      <JobTrackerFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        initialData={null}
        defaultStatus="Saved"
        onSuccess={() => {}}
      />
    </Frame>
  );
}
