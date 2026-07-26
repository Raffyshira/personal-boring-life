"use client";

import {
  KanbanBoard,
  KanbanCard,
  KanbanCards,
  KanbanHeader,
  KanbanProvider,
} from "@/components/ui/kanban";
import { useState, useTransition, useEffect } from "react";
import { JobApplication } from "@/types/job-tracker";
import { JobTrackerFormSheet } from "./jobtracker-form-sheet";
import { JobTrackerActions } from "./jobtracker-actions";
import { updateJobApplication } from "@/app/actions/job-tracker";
import { toastManager } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";
import { Plus } from "lucide-react";
import {
  IconBookmark,
  IconBrandOffice,
  IconBuilding,
  IconDots,
  IconExternalLink,
  IconHome,
  IconLocation,
  IconMapPin,
  IconPin,
  IconPlus,
  IconRefresh,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { deleteJobApplication } from "@/app/actions/job-tracker";
import Link from "next/link";
import { formatSalaryRange } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { DynamicBadge } from "../../shared/dynamic-badge";

const columns = [
  { id: "Saved", name: "Saved", color: "#6B7280" },
  { id: "Applied", name: "Applied", color: "#3B82F6" },
  { id: "Interviewing", name: "Interviewing", color: "#F59E0B" },
  { id: "Offered", name: "Offered", color: "#8B5CF6" },
  { id: "Accepted", name: "Accepted", color: "#10B981" },
  { id: "Rejected", name: "Rejected", color: "#EF4444" },
];

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default function JobTrackerKanban({
  initialData,
}: {
  initialData: JobApplication[];
}) {
  // Transform initial data to match KanbanProvider format: must have a 'column' and 'name' property
  const [items, setItems] = useState(() =>
    initialData.map((app) => ({
      ...app,
      column: app.status,
      name: app.company_name, // Required by KanbanItemProps
    }))
  );

  const [isPending, startTransition] = useTransition();
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [defaultColumn, setDefaultColumn] = useState<any>("Saved");

  // Sync with initialData changes (e.g. after form submit)
  useEffect(() => {
    setItems(
      initialData.map((app) => ({
        ...app,
        column: app.status,
        name: app.company_name,
      }))
    );
  }, [initialData]);

  const handleDataChange = (newItems: any[]) => {
    // Just update the local state for UI preview during drag
    // Optimistically update both column and status for UI consistency
    const updatedItems = newItems.map((item) => {
      const originalItem = initialData.find((i) => i.id === item.id);
      if (originalItem && originalItem.status !== item.column) {
        return { ...item, status: item.column };
      }
      return item;
    });

    setItems(updatedItems);
  };

  const handleDragEnd = (event: any) => {
    const { active } = event;
    if (!active) return;

    // Find the item in our current local state (which was updated by handleDataChange during dragOver)
    const currentItem = items.find((i) => i.id === active.id);
    const originalItem = initialData.find((i) => i.id === active.id);

    // If it actually moved to a different column compared to the database
    if (
      currentItem &&
      originalItem &&
      currentItem.column !== originalItem.status
    ) {
      startTransition(async () => {
        try {
          await updateJobApplication(currentItem.id, {
            status: currentItem.column,
          });
          if (currentItem.column === "Accepted") {
            confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
            toastManager.add({
              type: "success",
              title: "Yeayyy",
              description:
                "Selamat ya! Kerja kerasmu, malam-malam tanpa tidur, dan rasa sabarmu waktu nyari kerja akhirnya berbuah manis. Kamu pantas banget dapat posisi ini. Selalu ingat betapa kuatnya kamu bisa melewati proses yang enggak mudah kemarin.",
            });
          } else {
            toastManager.add({
              type: "success",
              title: `Moved to ${currentItem.column}`,
            });
          }
        } catch (error) {
          toastManager.add({
            type: "error",
            title: "Failed to update status",
          });
          // Revert on error
          setItems(
            initialData.map((app) => ({
              ...app,
              column: app.status,
              name: app.company_name,
            }))
          );
        }
      });
    }
  };

  const getBadgeVariant = (
    workType: string | undefined
  ): "success" | "warning" | "info" | "secondary" => {
    switch (workType?.toLowerCase()) {
      case "remote":
        return "success";
      case "hybrid":
        return "warning";
      case "on-site":
        return "info";
      default:
        return "secondary";
    }
  };

  const renderIcon = (iconName: string | undefined) => {
    const iconProps = {
      size: 4,
      "aria-hidden": "true" as const,
    };

    switch (iconName) {
      case "Remote":
        return <IconHome {...iconProps} />;
      case "On-site":
        return <IconBuilding {...iconProps} />;
      case "Hybrid":
        return <IconRefresh {...iconProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full min-h-[500px] md:h-[calc(100svh-260px)]">
      <KanbanProvider
        columns={columns}
        data={items}
        onDataChange={handleDataChange}
        onDragEnd={handleDragEnd}
        className="flex flex-col md:grid md:size-full md:auto-cols-fr md:grid-flow-col"
      >
        {(column) => (
          <KanbanBoard className="rounded-2xl" id={column.id} key={column.id}>
            <KanbanHeader>
              <div className="flex w-full items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: column.color }}
                  />
                  <span className="text-sm font-semibold">{column.name}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {items.filter((i) => i.column === column.id).length}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-6 w-6 p-0"
                  onClick={() => {
                    setSelectedApp(null);
                    setDefaultColumn(column.id);
                    setIsSheetOpen(true);
                  }}
                >
                  <IconPlus aria-hidden="true" />
                </Button>
              </div>
            </KanbanHeader>
            <div className="flex min-h-0 flex-1 flex-col">
              <KanbanCards id={column.id}>
                {(item: (typeof items)[number]) => (
                  <KanbanCard
                    column={column.id}
                    id={item.id}
                    key={item.id}
                    name={item.company_name}
                    onClick={() => {
                      setSelectedApp(item);
                      setIsSheetOpen(true);
                    }}
                    className="rounded-xl before:rounded-xl"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between">
                        <div className="flex flex-col items-start">
                          <p className="m-0 text-base leading-tight font-semibold">
                            {item.company_name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {item.job_title}
                          </p>
                        </div>
                        <JobTrackerActions
                          item={item}
                          onEdit={(item) => {
                            setSelectedApp(item);
                            setIsSheetOpen(true);
                          }}
                        />
                      </div>

                      {(item.location ||
                        item.work_type ||
                        item.employment_type) && (
                        <div className="flex w-full flex-wrap items-center gap-1 text-[10px] text-muted-foreground">
                          {item.work_type && (
                            <DynamicBadge label={item.work_type} />
                          )}
                          {item.employment_type && (
                            <DynamicBadge label={item.employment_type} />
                          )}

                          {item.location && (
                            <Badge
                              variant="secondary"
                              className="max-w-[120px] truncate"
                            >
                              <IconMapPin
                                className="text-muted-foreground"
                                aria-hidden="true"
                              />
                              <span className="truncate text-muted-foreground">
                                {item.location}
                              </span>
                            </Badge>
                          )}
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {formatSalaryRange(item.salary)}
                        </p>
                      </div>
                      <div className="mt-1 flex items-center justify-between">
                        <p className="m-0 text-[10px] text-muted-foreground">
                          {item.status === "Interviewing" && item.interview_date
                            ? `Interview: ${dateFormatter.format(new Date(item.interview_date))}`
                            : item.status === "Offered" && item.offer_deadline
                              ? `Deadline: ${dateFormatter.format(new Date(item.offer_deadline))}`
                              : `Applied at ${dateFormatter.format(new Date(item.updated_at))}`}
                        </p>
                        <span className="m-0 text-[10px] text-muted-foreground">
                          {formatDistanceToNow(new Date(item.created_at), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                  </KanbanCard>
                )}
              </KanbanCards>
            </div>
          </KanbanBoard>
        )}
      </KanbanProvider>

      <JobTrackerFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        initialData={selectedApp}
        defaultStatus={defaultColumn}
        onSuccess={() => {}}
      />
    </div>
  );
}
