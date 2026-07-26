"use client";

import React, { useState, useEffect } from "react";
import { JobApplication } from "@/types/job-tracker";
import JobTrackerTable from "@/components/dashboard/features/job-tracker/jobtracker-table";
import JobTrackerKanban from "@/components/dashboard/features/job-tracker/jobtracker-kanban";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { LayoutGrid, List, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { JobTrackerFormSheet } from "@/components/dashboard/features/job-tracker/jobtracker-form-sheet";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
} from "@/components/ui/select";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

type JobTrackerViewProps = {
  applications: JobApplication[];
};

export function JobTrackerView({ applications }: JobTrackerViewProps) {
  const [activeTab, setActiveTab] = useState("table");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const isMobile = useMediaQuery("max-md");

  const filteredApplications = React.useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch = searchQuery
        ? app.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.job_title.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      const matchesStatus =
        statusFilter === "all" ? true : app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchQuery, statusFilter]);

  return (
    <>
      <div className="flex h-full flex-1 flex-col gap-4">
        <Card className="flex flex-col gap-4 p-5">
          <div className="flex w-full items-start justify-between gap-4 md:items-center">
            <div className="flex w-full flex-1 flex-col">
              <h1 className="text-2xl leading-tight font-semibold">
                Job Tracker
              </h1>
              <p className="text-sm text-muted-foreground md:text-base">
                Pantau dan kelola proses lamaran kerjamu di sini.
              </p>
            </div>

            <div>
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

          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <InputGroup className="flex-1">
              <InputGroupInput
                placeholder="Search company or role..."
                value={searchQuery ?? ""}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-background pl-9"
              />
              <InputGroupAddon align="inline-start">
                <Search />
              </InputGroupAddon>
            </InputGroup>
            <div className="flex w-full items-center gap-4 sm:w-fit">
              <div className="w-full sm:w-[180px]">
                <Select
                  value={statusFilter}
                  onValueChange={(val: any) => setStatusFilter(val)}
                >
                  <SelectTrigger className="bg-background">
                    <span className="flex-1 truncate text-left capitalize">
                      {statusFilter === "all" ? "All Statuses" : statusFilter}
                    </span>
                  </SelectTrigger>
                  <SelectPopup alignItemWithTrigger={false}>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Saved">Saved</SelectItem>
                    <SelectItem value="Applied">Applied</SelectItem>
                    <SelectItem value="Interviewing">Interviewing</SelectItem>
                    <SelectItem value="Offered">Offered</SelectItem>
                    <SelectItem value="Accepted">Accepted</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectPopup>
                </Select>
              </div>
              <Tabs
                defaultValue="table"
                value={activeTab}
                onValueChange={setActiveTab as any}
              >
                <TabsList variant="default">
                  <TabsTab value="table" className="gap-2">
                    <List className="size-4" />
                    <span className="hidden md:inline">Table</span>
                  </TabsTab>
                  <TabsTab value="kanban" className="gap-2">
                    <LayoutGrid className="size-4" />
                    <span className="hidden md:inline">Kanban</span>
                  </TabsTab>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </Card>

        <div className="flex h-full flex-1 flex-col">
          <div className="flex-1 overflow-hidden">
            {activeTab === "table" ? (
              <JobTrackerTable initialData={filteredApplications} />
            ) : (
              <JobTrackerKanban initialData={filteredApplications} />
            )}
          </div>
        </div>
      </div>

      <JobTrackerFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        initialData={null}
        defaultStatus="Saved"
        onSuccess={() => {}}
      />
    </>
  );
}
