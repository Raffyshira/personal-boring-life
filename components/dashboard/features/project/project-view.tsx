"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useTaskStore } from "@/store/task-store";
import { useLabelStore } from "@/store/label-store";
import { useProjectStore } from "@/store/project-store";
import { TaskDialog } from "@/components/dashboard/features/my-tasks/shared/task-dialog";
import { TasksDataTable } from "@/components/dashboard/features/my-tasks/tasks-table/tasks-data-table";
import {
  IconCalendarEvent,
  IconDots,
  IconFidgetSpinner,
  IconFilter2,
  IconLayoutKanban,
  IconList,
  IconPlus,
  IconSortDescending,
  IconStack2,
  IconPencil,
  IconUsers,
  IconTag,
} from "@tabler/icons-react";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Menu,
  MenuTrigger,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuGroupLabel,
  MenuSeparator,
  MenuGroup,
} from "@/components/ui/menu";
import { TaskKanban } from "@/components/dashboard/features/my-tasks/tasks-kanban/tasks-kanban";
import {
  EventCalendar,
  type CalendarEvent,
} from "@/components/dashboard/features/my-tasks/tasks-calendar";
import TaskDetailSheet from "@/components/dashboard/features/my-tasks/shared/task-detail-sheet";
import { useMediaQuery } from "@/hooks/use-media-query";

export function ProjectView({ projectId }: { projectId: string }) {
  const { tasks, isLoading, fetchTasks, createTask, updateTask, deleteTask } =
    useTaskStore();
  const { fetchLabels } = useLabelStore();
  const { projects } = useProjectStore();

  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [filterPriority, setFilterPriority] = useState("All Priorities");
  const [sortBy, setSortBy] = useState("Default Sort");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeView, setActiveView] = useState("table");

  const selectedTask = selectedTaskId
    ? tasks.find((t) => t.id === selectedTaskId) || null
    : null;

  const project = projects.find((p) => p.id === projectId);

  const isMobile = useMediaQuery("max-md");

  const projectTasks = useMemo(() => {
    return tasks.filter((t) => t.project_id === projectId);
  }, [tasks, projectId]);

  const displayTasks = useMemo(() => {
    const getDueTimestamp = (t: any) => {
      if (!t.due_date) return Infinity; // null dates go to the bottom
      const d = new Date(t.due_date);
      if (!t.all_day && t.end_time) {
        const [h, m] = t.end_time.split(":");
        d.setHours(parseInt(h, 10), parseInt(m, 10), 0);
      }
      return d.getTime();
    };

    return projectTasks
      .filter(
        (t) =>
          filterPriority === "All Priorities" ||
          t.priority === filterPriority.toLowerCase()
      )
      .sort((a, b) => {
        if (sortBy === "Name") return a.name.localeCompare(b.name);
        if (sortBy === "Due Date")
          return getDueTimestamp(a) - getDueTimestamp(b);
        return 0;
      });
  }, [projectTasks, filterPriority, sortBy]);

  const calendarEvents: CalendarEvent[] = useMemo(() => {
    return displayTasks.map((t) => {
      let start: Date;
      let end: Date;
      let allDay = true;

      if (t.start_date && t.due_date) {
        start = new Date(t.start_date);
        if (!t.all_day && t.start_time) {
          const [sh, sm] = t.start_time.split(":");
          start.setHours(parseInt(sh, 10), parseInt(sm, 10), 0);
        }

        end = new Date(t.due_date);
        if (!t.all_day && t.end_time) {
          const [eh, em] = t.end_time.split(":");
          end.setHours(parseInt(eh, 10), parseInt(em, 10), 0);
        }

        allDay = t.all_day ?? false;
      } else {
        start = t.created_at ? new Date(t.created_at) : new Date();
        end = t.due_date
          ? new Date(t.due_date)
          : new Date(start.getTime() + 60 * 60 * 1000);
      }

      return {
        id: t.id,
        title: t.name,
        start,
        end,
        allDay,
        color:
          (t.color as any) ||
          (t.priority === "high"
            ? "rose"
            : t.priority === "low"
              ? "amber"
              : "sky"),
        status: t.status,
        priority: t.priority,
      };
    });
  }, [displayTasks]);

  const items = [
    { icon: IconList, label: "Table", value: "table" },
    { icon: IconLayoutKanban, label: "Kanban", value: "kanban" },
    { icon: IconCalendarEvent, label: "Calendar", value: "calendar" },
  ];

  useEffect(() => {
    fetchTasks();
    fetchLabels();
  }, [fetchTasks, fetchLabels]);

  return (
    <div>
      <div className="flex flex-col items-start gap-6 p-4 pb-0 md:p-6 md:pb-0">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground/90">
            {project?.name || "Project"}
          </h1>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full text-muted-foreground hover:bg-muted"
          >
            <IconPencil className="size-4" />
          </Button>
        </div>

        <div className="grid w-full grid-cols-[120px_1fr] gap-x-4 gap-y-5 text-sm lg:w-3/4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <IconFidgetSpinner className="size-4" />
            <span>Status</span>
          </div>
          <div className="flex items-center">
            <Badge
              variant="outline"
              className="rounded-md border-amber-200/60 bg-amber-50 px-3 font-medium text-amber-700 shadow-none hover:bg-amber-50"
            >
              <span className="mr-2 size-1.5 rounded-full bg-amber-400" />
              On Progress
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <IconUsers className="size-4" />
            <span>Assignees</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/50 py-1 pr-3 pl-1">
              <img
                src="https://i.pravatar.cc/150?u=1"
                className="size-6 rounded-full"
                alt="John Steel"
              />
              <span className="text-xs font-medium">John Steel</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/50 py-1 pr-3 pl-1">
              <img
                src="https://i.pravatar.cc/150?u=2"
                className="size-6 rounded-full"
                alt="Morgan Peter"
              />
              <span className="text-xs font-medium">Morgan Peter</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/50 py-1 pr-3 pl-1">
              <img
                src="https://i.pravatar.cc/150?u=3"
                className="size-6 rounded-full"
                alt="Christina Pearl"
              />
              <span className="text-xs font-medium">Christina Pearl</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border/50 bg-muted/50 py-1 pr-3 pl-1">
              <img
                src="https://i.pravatar.cc/150?u=4"
                className="size-6 rounded-full"
                alt="Malik"
              />
              <span className="text-xs font-medium">Malik</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="ml-1 h-8 rounded-full border border-dashed bg-transparent px-3 text-xs text-muted-foreground hover:bg-muted/50"
            >
              <IconPlus className="mr-1 size-3" />
              Add
            </Button>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <IconCalendarEvent className="size-4" />
            <span>Deadline</span>
          </div>
          <div className="flex items-center font-medium text-foreground">
            March 21, 2024{" "}
            <span className="ml-1.5 font-normal text-muted-foreground">
              (19 days more)
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <IconTag className="size-4" />
            <span>Tags</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="rounded-md bg-blue-50 px-3 font-normal text-blue-600 shadow-none hover:bg-blue-50"
            >
              UI Design
            </Badge>
            <Badge
              variant="secondary"
              className="rounded-md bg-red-50 px-3 font-normal text-red-600 shadow-none hover:bg-red-50"
            >
              Mobile
            </Badge>
            <Badge
              variant="secondary"
              className="rounded-md bg-emerald-50 px-3 font-normal text-emerald-600 shadow-none hover:bg-emerald-50"
            >
              Middle Project
            </Badge>
            <span className="ml-2 cursor-pointer text-[13px] text-muted-foreground hover:underline">
              Add more...
            </span>
          </div>
        </div>
      </div>
      <div className="mt-8 flex w-full max-w-full flex-col gap-6">
        {isLoading && tasks.length === 0 ? (
          <div className="flex items-center justify-center p-12">
            <Spinner />
            <span className="ml-2 text-sm text-foreground">
              Loading Tasks...
            </span>
          </div>
        ) : (
          <Tabs
            value={activeView}
            onValueChange={setActiveView}
            className="w-full"
          >
            <div className="mb-4 flex w-full flex-wrap items-end justify-between gap-2 md:border-b md:px-0 md:pb-0">
              <div className="w-fit py-2 sm:hidden">
                <Select
                  value={items.find((i) => i.value === activeView) || items[0]}
                  onValueChange={(val: any) =>
                    setActiveView(val?.value || "table")
                  }
                  items={items}
                  itemToStringValue={(item: any) => item.value}
                >
                  <SelectTrigger size="sm" className="rounded-md">
                    <SelectValue>
                      {(item: any) => (
                        <span className="flex items-center gap-2">
                          <item.icon className="size-4" />
                          <span className="truncate">{item.label}</span>
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {items.map((item) => (
                      <SelectItem key={item.value} value={item}>
                        <span className="flex items-center gap-2">
                          <item.icon className="size-4" />
                          <span className="truncate">{item.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <TabsList
                className="hidden px-4 sm:flex sm:w-fit"
                variant="underline"
              >
                {items.map((item) => (
                  <TabsTrigger
                    key={item.value}
                    value={item.value}
                    className="px-4"
                  >
                    <item.icon aria-hidden="true" />
                    <span>{item.label}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              <div className="flex flex-wrap items-center md:mr-5">
                {/* Desktop Filters */}
                <div className="mr-5 hidden items-center gap-2 text-sm md:flex">
                  <div className="flex items-center">
                    <Select
                      value={filterPriority}
                      onValueChange={(val) =>
                        setFilterPriority(val || "All Priorities")
                      }
                      items={[
                        { label: "All Priorities", value: "All Priorities" },
                        { label: "High", value: "High" },
                        { label: "Normal", value: "Normal" },
                        { label: "Low", value: "Low" },
                      ]}
                    >
                      <SelectTrigger className="h-8 w-fit bg-transparent shadow-none">
                        <IconFilter2 className="size-4 opacity-50" />
                        <SelectValue placeholder="All Priorities" />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {[
                          { label: "All Priorities", value: "All Priorities" },
                          { label: "High", value: "High" },
                          { label: "Normal", value: "Normal" },
                          { label: "Low", value: "Low" },
                        ].map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center">
                    <Select
                      value={sortBy}
                      onValueChange={(val) => setSortBy(val || "Default Sort")}
                      items={[
                        { label: "Default Sort", value: "Default Sort" },
                        { label: "Name", value: "Name" },
                        { label: "Due Date", value: "Due Date" },
                      ]}
                    >
                      <SelectTrigger className="h-8 w-fit bg-transparent shadow-none">
                        <IconSortDescending className="size-4 opacity-50" />
                        <SelectValue placeholder="Default Sort" />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        {[
                          { label: "Default Sort", value: "Default Sort" },
                          { label: "Name", value: "Name" },
                          { label: "Due Date", value: "Due Date" },
                        ].map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Mobile Filters */}
                <div className="mr-2 flex items-center gap-2 md:hidden">
                  <Menu>
                    <MenuTrigger className="flex h-8 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm font-medium shadow-sm/5 ring-ring/24 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px]">
                      <IconFilter2 className="size-4 opacity-50" />
                      <span>Filters</span>
                    </MenuTrigger>
                    <MenuPopup align="end" className="w-48">
                      <MenuGroup>
                        <MenuGroupLabel>Priority</MenuGroupLabel>
                        <MenuRadioGroup
                          value={filterPriority}
                          onValueChange={(val) =>
                            setFilterPriority(val || "All Priorities")
                          }
                        >
                          <MenuRadioItem value="All Priorities">
                            All Priorities
                          </MenuRadioItem>
                          <MenuRadioItem value="High">High</MenuRadioItem>
                          <MenuRadioItem value="Normal">Normal</MenuRadioItem>
                          <MenuRadioItem value="Low">Low</MenuRadioItem>
                        </MenuRadioGroup>
                      </MenuGroup>

                      <MenuSeparator />
                      <MenuGroup>
                        <MenuGroupLabel>Sort By</MenuGroupLabel>
                        <MenuRadioGroup
                          value={sortBy}
                          onValueChange={(val) =>
                            setSortBy(val || "Default Sort")
                          }
                        >
                          <MenuRadioItem value="Default Sort">
                            Default Sort
                          </MenuRadioItem>
                          <MenuRadioItem value="Name">Name</MenuRadioItem>
                          <MenuRadioItem value="Due Date">
                            Due Date
                          </MenuRadioItem>
                        </MenuRadioGroup>
                      </MenuGroup>
                    </MenuPopup>
                  </Menu>
                </div>
                <Button
                  onClick={() => {
                    setSelectedTaskId(null);
                    setIsNewTaskOpen(true);
                  }}
                  size={isMobile ? "icon-sm" : "default"}
                >
                  <IconPlus />
                  <span className="hidden md:inline">New task</span>
                </Button>
              </div>
            </div>

            <TabsContent value="table" className="mt-0 px-4">
              <TasksDataTable tasks={displayTasks} projectId={projectId} />
            </TabsContent>

            <TabsContent value="kanban" className="mt-0 px-4">
              <TaskKanban tasks={displayTasks} />
            </TabsContent>

            <TabsContent value="calendar" className="mt-0 px-4">
              <EventCalendar
                events={calendarEvents}
                onEventAdd={(e) =>
                  createTask({
                    name: e.title,
                    status: (e.status || "todo") as any,
                    priority: (e.priority || "normal") as any,
                    due_date: e.end.toISOString(),
                    color: e.color,
                    all_day: e.allDay || false,
                    is_priority: false,
                    project_id: projectId,
                  })
                }
                onEventUpdate={(e) =>
                  updateTask(e.id, {
                    name: e.title,
                    status: e.status as any,
                    priority: e.priority as any,
                    due_date: e.end.toISOString(),
                    color: e.color,
                    all_day: e.allDay || false,
                  })
                }
                onEventDelete={(id) => deleteTask(id)}
                onEventClick={(event) => {
                  const task = tasks.find((t) => t.id === event.id);
                  if (task) {
                    setSelectedTaskId(task.id);
                    setIsDetailOpen(true);
                  }
                }}
                onDateClick={() => {
                  setSelectedTaskId(null);
                  setIsNewTaskOpen(true);
                }}
              />
            </TabsContent>
          </Tabs>
        )}
        <TaskDialog
          open={isNewTaskOpen}
          onOpenChange={setIsNewTaskOpen}
          task={selectedTask || undefined}
          projectId={projectId}
        />
        {selectedTask && (
          <TaskDetailSheet
            open={isDetailOpen}
            onOpenChange={setIsDetailOpen}
            task={selectedTask}
            onEdit={() => setIsNewTaskOpen(true)}
          />
        )}
      </div>
    </div>
  );
}
