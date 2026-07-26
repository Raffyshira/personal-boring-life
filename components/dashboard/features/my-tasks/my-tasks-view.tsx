"use client";

import { useEffect, useState, useMemo } from "react";
import { useTaskStore } from "@/store/task-store";
import { useLabelStore } from "@/store/label-store";
import { useProjectStore } from "@/store/project-store";
import { TaskDialog } from "@/components/dashboard/features/my-tasks/shared/task-dialog";
import { TasksDataTable } from "@/components/dashboard/features/my-tasks/tasks-table/tasks-data-table";
import {
  IconCalendarEvent,
  IconDots,
  IconFilter2,
  IconLayoutDashboard,
  IconLayoutKanban,
  IconList,
  IconPlus,
  IconSortDescending,
  IconStack2,
} from "@tabler/icons-react";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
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
import { TaskKanban } from "./tasks-kanban/tasks-kanban";
import { EventCalendar, type CalendarEvent } from "./tasks-calendar";
import TaskDetailSheet from "./shared/task-detail-sheet";
import { TaskWithRelations } from "@/types/task";
import { useMediaQuery } from "@/hooks/use-media-query";

export function TasksView() {
  const { tasks, isLoading, fetchTasks, createTask, updateTask, deleteTask } =
    useTaskStore();
  const { fetchLabels } = useLabelStore();
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [filterPriority, setFilterPriority] = useState("All Priorities");
  const [sortBy, setSortBy] = useState("Default Sort");
  const [groupBy, setGroupBy] = useState("None");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const selectedTask = selectedTaskId
    ? tasks.find((t) => t.id === selectedTaskId) || null
    : null;
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeView, setActiveView] = useState("table");

  const { projects } = useProjectStore();

  const isMobile = useMediaQuery("max-md");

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

    return tasks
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
  }, [tasks, filterPriority, sortBy]);

  const groupedTasks = useMemo(() => {
    if (groupBy === "None") return null;

    if (groupBy === "Project") {
      const groups: Record<string, TaskWithRelations[]> = {};
      const noProjectTasks: TaskWithRelations[] = [];

      displayTasks.forEach((task) => {
        if (task.project_id) {
          if (!groups[task.project_id]) groups[task.project_id] = [];
          groups[task.project_id].push(task);
        } else {
          noProjectTasks.push(task);
        }
      });
      return { groups, noProjectTasks };
    }
    return null;
  }, [displayTasks, groupBy]);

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
    <div className="flex w-full max-w-full flex-col gap-6">
      {isLoading && tasks.length === 0 ? (
        <div className="flex min-h-screen items-center justify-center gap-2">
          <Spinner />
          <span className="text-sm text-foreground">Loading Tasks...</span>
        </div>
      ) : (
        <Tabs value={activeView} onValueChange={setActiveView}>
          <div className="mb-2 flex w-full flex-wrap items-end justify-between gap-2 md:border-t md:border-b md:px-0 md:pb-0">
            <div className="w-fit px-4 py-2 sm:hidden">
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
              className="hidden px-3 sm:flex sm:w-fit"
              variant="underline"
            >
              {items.map((item) => (
                <TabsTrigger key={item.value} value={item.value}>
                  <item.icon aria-hidden="true" />
                  <span>{item.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="flex flex-wrap items-center px-4 md:mr-5">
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
                <div className="flex items-center">
                  <Select
                    value={groupBy}
                    onValueChange={(val) => setGroupBy(val || "None")}
                    items={[
                      { label: "No Grouping", value: "None" },
                      { label: "Group by Project", value: "Project" },
                    ]}
                  >
                    <SelectTrigger className="h-8 w-fit bg-transparent shadow-none">
                      <IconStack2 className="size-4 opacity-50" />
                      <SelectValue placeholder="No Grouping" />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {[
                        { label: "No Grouping", value: "None" },
                        { label: "Group by Project", value: "Project" },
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
                        <MenuRadioItem value="Due Date">Due Date</MenuRadioItem>
                      </MenuRadioGroup>
                    </MenuGroup>
                    <MenuSeparator />
                    <MenuGroup>
                      <MenuGroupLabel>Group By</MenuGroupLabel>
                      <MenuRadioGroup
                        value={groupBy}
                        onValueChange={(val) =>
                          setGroupBy(val || "None")
                        }
                      >
                        <MenuRadioItem value="None">
                          No Grouping
                        </MenuRadioItem>
                        <MenuRadioItem value="Project">Project</MenuRadioItem>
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
              {/* <Button variant="ghost" size="icon">
                <IconDots aria-hidden="true" />
                <span className="sr-only">actions button</span>
              </Button> */}
            </div>
          </div>

          <TabsContent value="table" className="mt-0 px-4">
            {groupedTasks ? (
              <div className="flex flex-col gap-8">
                {Object.entries(groupedTasks.groups).map(([projectId, groupTasks]) => {
                  const project = projects.find((p) => p.id === projectId);
                  return (
                    <div key={projectId} className="flex flex-col gap-2">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        <IconStack2 className="size-5 text-muted-foreground" />
                        {project?.name || "Unknown Project"}
                      </h3>
                      <TasksDataTable tasks={groupTasks} projectId={projectId} />
                    </div>
                  );
                })}
                {groupedTasks.noProjectTasks.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h3 className="font-semibold text-lg text-muted-foreground flex items-center gap-2">
                      <IconStack2 className="size-5" />
                      No Project
                    </h3>
                    <TasksDataTable tasks={groupedTasks.noProjectTasks} />
                  </div>
                )}
              </div>
            ) : (
              <TasksDataTable tasks={displayTasks} />
            )}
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
  );
}
