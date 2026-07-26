import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetPrimitive,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { formatDateTime } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { TaskWithRelations, Label as LabelType } from "@/types/task";
import {
  IconCalendar,
  IconClock,
  IconClockPlus,
  IconDotsVertical,
  IconStar,
  IconLabelImportant,
  IconCircleCheck,
  IconPlus,
  IconTrash,
  IconPencil,
  IconExternalLink,
} from "@tabler/icons-react";
import { XIcon } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useTaskStore } from "@/store/task-store";
import { useLabelStore } from "@/store/label-store";
import { useProjectStore } from "@/store/project-store";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Combobox,
  ComboboxInput,
  ComboboxPopup,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import { IconFolder } from "@tabler/icons-react";

interface TaskDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: TaskWithRelations | null;
  onEdit?: () => void;
}

type FieldConfig = {
  key: keyof Omit<
    TaskWithRelations,
    "sub_tasks" | "task_labels" | "task_assignees"
  >;
  label: string;
  icon: React.ElementType;
  format?: (value: any) => React.ReactNode;
};

type BadgeConfig = {
  label: string;
  badgeClasses: string;
  dotClasses: string;
};

const statusConfig: Record<string, BadgeConfig> = {
  todo: {
    label: "To Do",
    badgeClasses:
      "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800",
    dotClasses: "bg-blue-500",
  },
  in_progress: {
    label: "In Progress",
    badgeClasses:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800",
    dotClasses: "bg-emerald-500",
  },
  upcoming: {
    label: "Upcoming",
    badgeClasses:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800",
    dotClasses: "bg-amber-500",
  },
  completed: {
    label: "Completed",
    badgeClasses:
      "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700",
    dotClasses: "bg-gray-500",
  },
};

const priorityConfig: Record<string, BadgeConfig> = {
  high: {
    label: "High",
    badgeClasses:
      "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800",
    dotClasses: "bg-red-500",
  },
  low: {
    label: "Low",
    badgeClasses:
      "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/40 dark:text-green-300 dark:border-green-800",
    dotClasses: "bg-green-500",
  },
  normal: {
    label: "Normal",
    badgeClasses:
      "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300 dark:border-yellow-800",
    dotClasses: "bg-yellow-500",
  },
};

function formatBadge(
  value: string | null | undefined,
  configMap: Record<string, BadgeConfig>,
  fallbackLabel?: string
): React.ReactNode {
  if (!value) return "-";
  const key = value.toLowerCase();
  const config = configMap[key];
  if (!config) {
    return <Badge variant="outline">{fallbackLabel ?? value}</Badge>;
  }
  return (
    <Badge className={config.badgeClasses}>
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${config.dotClasses}`}
      />
      {config.label}
    </Badge>
  );
}

const formatRelativeDate = (
  dateString?: string | null,
  type?: "due" | "created"
) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  const diff = Math.ceil(
    (date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diff === 0)
    return `Today, ${date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`;
  if (diff === 1) return "Tomorrow";
  if (diff < 0) return `${Math.abs(diff)} days ago`;
  return `${diff} days left`;
};

const taskFields: FieldConfig[] = [
  {
    key: "created_at",
    label: "Created Time",
    icon: IconClockPlus,
    format: (value) => formatDateTime(value, "dd MMMM yyyy HH:mm"),
  },
  {
    key: "status",
    label: "Status",
    icon: IconLabelImportant,
    format: (value) => formatBadge(value, statusConfig),
  },
  {
    key: "priority",
    label: "Priority",
    icon: IconCircleCheck,
    format: (value) => formatBadge(value, priorityConfig),
  },
  {
    key: "due_date",
    label: "Due Date",
    icon: IconCalendar,
    format: (value) => formatRelativeDate(value, "due"),
  },
  {
    key: "link",
    label: "External Link",
    icon: IconExternalLink,
    format: (value) =>
      value ? (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-blue-500 hover:underline"
        >
          Open Link
        </a>
      ) : (
        "-"
      ),
  },
];

// Sub-task Section Component
function SubTasksSection({ task }: { task: TaskWithRelations }) {
  const { addSubTask, toggleSubTask, deleteSubTask } = useTaskStore();
  const [newName, setNewName] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await addSubTask(task.id, newName.trim());
    setNewName("");
  };

  const subTasks = task.sub_tasks || [];

  return (
    <div className="flex flex-col gap-3 px-4">
      <div className="flex flex-col gap-2">
        {subTasks.map((st) => (
          <div
            key={st.id}
            className="group -mx-1 flex items-center gap-3 rounded-md border border-transparent p-1 hover:border-border hover:bg-muted/50"
          >
            <Checkbox
              checked={st.is_completed}
              onCheckedChange={(checked) =>
                toggleSubTask(task.id, st.id, !!checked)
              }
            />
            <span
              className={cn(
                "flex-1 text-sm transition-all",
                st.is_completed && "text-muted-foreground line-through"
              )}
            >
              {st.name}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-6 w-6 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive"
              onClick={() => deleteSubTask(task.id, st.id)}
            >
              <IconTrash className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
      <form onSubmit={handleAdd} className="mt-2 flex items-center gap-2">
        <Input
          placeholder="Add sub-task..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="h-8 text-sm"
        />
        <Button type="submit" size="sm" variant="secondary" className="h-8">
          Add
        </Button>
      </form>
    </div>
  );
}

// Label Section Component
function LabelsSection({ task }: { task: TaskWithRelations }) {
  const { labels, createLabel, deleteLabel } = useLabelStore();
  const { addLabelToTask, removeLabelFromTask } = useTaskStore();
  const [isOpen, setIsOpen] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState("bg-blue-500");

  const taskLabelIds = new Set(
    (task.task_labels || []).map((tl) => tl.labels.id)
  );

  const handleToggleLabel = async (label: LabelType) => {
    if (taskLabelIds.has(label.id)) {
      await removeLabelFromTask(task.id, label.id);
    } else {
      await addLabelToTask(task.id, label.id);
    }
  };

  const handleCreateLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelName.trim()) return;
    await createLabel(newLabelName.trim(), newLabelColor);
    setNewLabelName("");
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <IconLabelImportant className="size-4" />
          <span>Labels</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(task.task_labels || []).map(({ labels: label }) => (
            <Badge
              key={label.id}
              variant="outline"
              className="flex items-center gap-1.5 rounded-full"
            >
              <span className={cn("size-2 rounded-full", label.color)} />
              {label.name}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className="h-6 rounded-full border-dashed px-2 text-xs"
              />
            }
          >
            <IconPlus className="mr-1 size-3" />
            Add Label
          </PopoverTrigger>
          <PopoverContent className="w-56 p-2" align="start">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                Apply labels
              </span>
              <div className="flex flex-col gap-1">
                {labels.length === 0 ? (
                  <span className="text-xs text-muted-foreground">
                    No labels found.
                  </span>
                ) : (
                  labels.map((label) => {
                    const isSelected = taskLabelIds.has(label.id);
                    return (
                      <div
                        key={label.id}
                        className="group flex items-center justify-between rounded-md hover:bg-muted"
                      >
                        <button
                          onClick={() => handleToggleLabel(label)}
                          className="flex flex-1 items-center gap-2 p-1.5 text-sm"
                        >
                          <span
                            className={cn(
                              "size-2.5 shrink-0 rounded-full",
                              label.color
                            )}
                          />
                          <span className="truncate">{label.name}</span>
                          {isSelected && (
                            <IconCircleCheck className="ml-auto size-4 shrink-0 text-primary" />
                          )}
                        </button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteLabel(label.id);
                          }}
                        >
                          <IconTrash className="size-3.5" />
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="my-1 h-px bg-border" />
              <form
                onSubmit={handleCreateLabel}
                className="flex flex-col gap-2"
              >
                <span className="text-xs font-semibold text-muted-foreground">
                  Create new label
                </span>
                <Input
                  placeholder="Label name"
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  className="h-8 text-xs"
                />
                <div className="flex items-center justify-between">
                  <div className="flex w-max flex-wrap gap-1">
                    {[
                      "bg-red-500",
                      "bg-orange-500",
                      "bg-amber-500",
                      "bg-green-500",
                      "bg-emerald-500",
                      "bg-blue-500",
                      "bg-indigo-500",
                      "bg-violet-500",
                      "bg-purple-500",
                      "bg-pink-500",
                    ].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewLabelColor(color)}
                        className={cn(
                          "size-4 rounded-full border-2 border-transparent transition-all hover:scale-110",
                          newLabelColor === color &&
                            "border-foreground ring-1 ring-border",
                          color
                        )}
                      />
                    ))}
                  </div>
                </div>
                <Button type="submit" size="sm" className="h-7 w-full text-xs">
                  Create
                </Button>
              </form>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

export default function TaskDetailSheet({
  open,
  onOpenChange,
  task,
  onEdit,
}: TaskDetailSheetProps) {
  const [descExpanded, setDescExpanded] = useState(false);
  const { updateTask } = useTaskStore();
  const { projects, fetchProjects } = useProjectStore();

  useEffect(() => {
    if (projects.length === 0) {
      fetchProjects();
    }
  }, [projects.length, fetchProjects]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup variant="inset" showCloseButton={false}>
        <div className="sticky">
          <div className="flex items-center justify-between border-b px-2 pt-2 pb-0">
            <SheetPrimitive.Close
              aria-label="Close"
              render={<Button size="icon" variant="ghost" />}
            >
              <XIcon />
            </SheetPrimitive.Close>
            <div className="flex items-center">
              {onEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  onClick={onEdit}
                  title="Edit Task"
                >
                  <IconPencil className="size-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="rounded-full">
                <IconDotsVertical className="size-4" />
              </Button>
            </div>
          </div>
        </div>

        <SheetHeader>
          <SheetTitle className="font-medium">{task?.name}</SheetTitle>
          <div className="mt-3.5 flex flex-col gap-4">
            <div className="grid w-full grid-cols-2 gap-y-4">
              {taskFields.map(({ key, label, icon: Icon, format }) => {
                const value = task?.[key];
                const displayValue = format ? format(value) : (value ?? "-");
                return (
                  <React.Fragment key={String(key)}>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Icon className="size-4" />
                      <span>{label}</span>
                    </div>
                    <span className="text-sm text-muted-foreground capitalize">
                      {displayValue}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Project Selector inline */}
            {task && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <IconFolder className="size-4" />
                  <span>Project</span>
                </div>
                <Combobox
                  value={task.project_id || ""}
                  onValueChange={async (val: any) => {
                    if (val !== task.project_id) {
                      await updateTask(task.id, { project_id: val || null });
                    }
                  }}
                  itemToStringLabel={(val: any) => projects.find((p) => p.id === val)?.name || ""}
                >
                  <ComboboxInput
                    placeholder="Assign to project..."
                    showClear={!!task.project_id}
                    clearProps={{
                      onClick: (e) => {
                        e.stopPropagation();
                        updateTask(task.id, { project_id: null });
                      },
                    }}
                  />
                  <ComboboxPopup>
                    <ComboboxList>
                      {projects.length === 0 && (
                        <ComboboxEmpty>No projects found.</ComboboxEmpty>
                      )}
                      {projects.map((p) => (
                        <ComboboxItem key={p.id} value={p.id}>
                          {p.name}
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxPopup>
                </Combobox>
              </div>
            )}

            {task && <LabelsSection task={task} />}
          </div>
          <Card className="mt-4 bg-accent">
            <CardHeader className="pt-4">
              <CardTitle className="font-medium">Task Description</CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <p
                className={cn(
                  "text-sm text-muted-foreground",
                  !descExpanded && "line-clamp-3"
                )}
              >
                {task?.description || "No description provided."}
              </p>
              {task?.description && task.description.length > 150 && (
                <button
                  onClick={() => setDescExpanded((v) => !v)}
                  className="mt-1 text-xs font-medium text-primary hover:underline"
                >
                  {descExpanded ? "Show less" : "Show more"}
                </button>
              )}
            </CardContent>
          </Card>
        </SheetHeader>
        <div className="fixed contents">
          <Tabs defaultValue="tab-1">
            <div className="mt-2 border-y">
              <TabsList variant="underline" className="px-4">
                <TabsTab value="tab-1">Activity</TabsTab>
                <TabsTab value="tab-2">Sub Tasks</TabsTab>
              </TabsList>
            </div>
            <TabsPanel value="tab-1" className="min-h-screen">
              <SheetPanel className="p-4 text-center text-xs text-muted-foreground">
                Activity log coming soon.
              </SheetPanel>
            </TabsPanel>
            <TabsPanel value="tab-2">
              {task && <SubTasksSection task={task} />}
            </TabsPanel>
          </Tabs>
        </div>
      </SheetPopup>
    </Sheet>
  );
}
