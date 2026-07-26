"use client";

import { useState, useEffect } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useTaskStore } from "@/store/task-store";
import { useProjectStore } from "@/store/project-store";
import { Task } from "@/types/task";

import { CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Combobox,
  ComboboxInput,
  ComboboxPopup,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxGroup,
  useComboboxFilter,
} from "@/components/ui/combobox";

import {
  ResponsiveDialog,
  ResponsiveDialogClose,
} from "@/components/dashboard/shared/responsive-dialog";
import { toastManager } from "@/components/ui/toast";
import { EventColor } from "../tasks-calendar";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { IconTrash } from "@tabler/icons-react";
import { ConfirmDeleteDialog } from "@/components/dashboard/shared/confirm-delete-dialog";
import { Spinner } from "@/components/ui/spinner";

const taskSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string(),
  project_id: z.string().nullable(),
  status: z.enum(["todo", "in_progress", "upcoming", "completed"]),
  priority: z.enum(["low", "normal", "high"]),
  due_date: z.string().nullable(),
  start_date: z.string().nullable(),
  all_day: z.boolean(),
  start_time: z.string().nullable(),
  end_time: z.string().nullable(),
  color: z.string().nullable(),
  link: z.string().nullable(),
  is_priority: z.boolean(),
});

type Props = {
  task?: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showTrigger?: boolean;
  projectId?: string;
};

const colorOptions: Array<{
  value: EventColor;
  label: string;
  bgClass: string;
  borderClass: string;
}> = [
  {
    bgClass: "bg-sky-400 data-checked:bg-sky-400",
    borderClass: "border-sky-400 data-checked:border-sky-400",
    label: "Sky",
    value: "sky",
  },
  {
    bgClass: "bg-amber-400 data-checked:bg-amber-400",
    borderClass: "border-amber-400 data-checked:border-amber-400",
    label: "Amber",
    value: "amber",
  },
  {
    bgClass: "bg-violet-400 data-checked:bg-violet-400",
    borderClass: "border-violet-400 data-checked:border-violet-400",
    label: "Violet",
    value: "violet",
  },
  {
    bgClass: "bg-rose-400 data-checked:bg-rose-400",
    borderClass: "border-rose-400 data-checked:border-rose-400",
    label: "Rose",
    value: "rose",
  },
  {
    bgClass: "bg-emerald-400 data-checked:bg-emerald-400",
    borderClass: "border-emerald-400 data-checked:border-emerald-400",
    label: "Emerald",
    value: "emerald",
  },
  {
    bgClass: "bg-orange-400 data-checked:bg-orange-400",
    borderClass: "border-orange-400 data-checked:border-orange-400",
    label: "Orange",
    value: "orange",
  },
];

export function TaskDialog({
  task,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = false,
  projectId,
}: Props) {
  const { updateTask, deleteTask } = useTaskStore();
  const { projects, fetchProjects } = useProjectStore();

  useEffect(() => {
    if (projects.length === 0) {
      fetchProjects();
    }
  }, [projects.length, fetchProjects]);

  const [internalOpen, setInternalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const isEditing = !!task;

  const form = useForm({
    defaultValues: {
      name: task?.name || "",
      description: task?.description || "",
      project_id: task?.project_id || projectId || null,
      status: (task?.status || "todo") as
        | "todo"
        | "in_progress"
        | "upcoming"
        | "completed",
      priority: (task?.priority || "normal") as "low" | "normal" | "high",
      due_date: task?.due_date ? new Date(task.due_date).toISOString() : null,
      start_date: task?.start_date
        ? new Date(task.start_date).toISOString()
        : null,
      all_day: task?.all_day ?? false,
      start_time: task?.start_time || null,
      end_time: task?.end_time || null,
      color: task?.color || null,
      link: task?.link || null,
      is_priority: task?.is_priority ?? false,
    },
    validators: {
      onChange: taskSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        if (isEditing) {
          await updateTask(task.id, value);
          toastManager.add({
            title: "Success",
            description: "Task updated successfully!",
            type: "success",
          });
        } else {
          await useTaskStore
            .getState()
            .createTask({ ...value, project_id: value.project_id || null });
          toastManager.add({
            title: "Success",
            description: "Task created successfully!",
            type: "success",
          });
        }
        setOpen(false);
      } catch (error: any) {
        toastManager.add({
          title: "Error",
          description: error.message || "Failed to update task",
          type: "error",
        });
      }
    },
  });

  // Reset form when task changes or dialog opens
  useEffect(() => {
    if (open) {
      form.reset();
    }
  }, [open, task?.id]);

  const FormFieldsContext = (
    <div className="flex flex-col gap-4">
      {/* Name */}
      <form.Field
        name="name"
        children={(field) => {
          const isInvalid =
            field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field data-invalid={isInvalid}>
              <FieldLabel htmlFor="name">Task Name</FieldLabel>
              <Input
                id="name"
                type="text"
                value={field.state.value}
                aria-invalid={isInvalid}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="E.g., Send email to client"
              />
              {isInvalid && (
                <FieldError errors={field.state.meta.errors as any} />
              )}
            </Field>
          );
        }}
      />

      {/* Description */}
      <form.Field
        name="description"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={field.state.value || ""}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Add details..."
              rows={4}
            />
          </div>
        )}
      />

      {/* Project */}
      <form.Field
        name="project_id"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="project">Project</Label>
            <Combobox
              value={field.state.value || ""}
              onValueChange={(val: any) => field.handleChange(val || null)}
              itemToStringLabel={(val: any) => projects.find((p) => p.id === val)?.name || ""}
            >
              <ComboboxInput
                placeholder="Select a project"
                showClear={!!field.state.value}
                clearProps={{ onClick: () => field.handleChange(null) }}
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
      />

      {/* Link */}
      <form.Field
        name="link"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="link">External Link</Label>
            <Input
              id="link"
              type="text"
              value={field.state.value || ""}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="https://..."
            />
          </div>
        )}
      />

      {/* Status */}
      <form.Field
        name="status"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              value={field.state.value}
              onValueChange={(val) =>
                field.handleChange(
                  val as "todo" | "in_progress" | "upcoming" | "completed"
                )
              }
            >
              <SelectTrigger className="capitalize">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      {/* Priority */}
      <form.Field
        name="priority"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              id="priority"
              value={field.state.value}
              onValueChange={(val) =>
                field.handleChange(val as "low" | "normal" | "high")
              }
            >
              <SelectTrigger className="capitalize">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectPopup>
            </Select>
          </div>
        )}
      />

      {/* Scheduling */}
      <div className="flex flex-col gap-4">
        {/* Start Row */}
        <div className="flex items-center gap-4">
          <form.Field
            name="start_date"
            children={(field) => {
              const dateValue = field.state.value
                ? parseISO(field.state.value)
                : undefined;
              return (
                <div className="flex flex-1 flex-col gap-2">
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger
                      id="start-date"
                      render={
                        <Button
                          className={cn(
                            "flex w-full items-center justify-start placeholder:text-muted-foreground",
                            !field.state.value && "text-muted-foreground"
                          )}
                          variant="outline"
                        />
                      }
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                      {dateValue ? (
                        format(dateValue, "MMMM do, yyyy")
                      ) : (
                        <span>Select date</span>
                      )}
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dateValue}
                        onSelect={(date) => {
                          field.handleChange(
                            date ? format(date, "yyyy-MM-dd") : null
                          );
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              );
            }}
          />

          <form.Subscribe
            selector={(state) => state.values.all_day}
            children={(allDay) => (
              <form.Field
                name="start_time"
                children={(field) => (
                  <div
                    className={cn(
                      "flex flex-col gap-2",
                      allDay && "pointer-events-none opacity-50"
                    )}
                  >
                    <Label>Start Time</Label>
                    <Select
                      value={field.state.value || ""}
                      onValueChange={field.handleChange}
                      disabled={allDay}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="" />
                      </SelectTrigger>
                      <SelectPopup alignItemWithTrigger={false}>
                        {Array.from({ length: 48 }).map((_, i) => {
                          const hour = Math.floor(i / 2);
                          const minute = i % 2 === 0 ? "00" : "30";
                          const timeStr = `${hour.toString().padStart(2, "0")}:${minute}`;
                          return (
                            <SelectItem key={timeStr} value={timeStr}>
                              {timeStr}
                            </SelectItem>
                          );
                        })}
                      </SelectPopup>
                    </Select>
                  </div>
                )}
              />
            )}
          />
        </div>

        {/* End Row */}
        <div className="flex items-center gap-4">
          <form.Field
            name="due_date"
            children={(field) => {
              const dateValue = field.state.value
                ? parseISO(field.state.value)
                : undefined;
              return (
                <div className="flex flex-1 flex-col gap-2">
                  <Label>End Date</Label>
                  <Popover>
                    <PopoverTrigger
                      id="due-date"
                      render={
                        <Button
                          className={cn(
                            "flex w-full items-center justify-start placeholder:text-muted-foreground",
                            !field.state.value && "text-muted-foreground"
                          )}
                          variant="outline"
                        />
                      }
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                      {dateValue ? (
                        format(dateValue, "MMMM do, yyyy")
                      ) : (
                        <span>Select date</span>
                      )}
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={dateValue}
                        onSelect={(date) => {
                          field.handleChange(
                            date ? format(date, "yyyy-MM-dd") : null
                          );
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              );
            }}
          />

          <form.Subscribe
            selector={(state) => state.values.all_day}
            children={(allDay) => (
              <form.Field
                name="end_time"
                children={(field) => (
                  <div
                    className={cn(
                      "flex flex-col gap-2",
                      allDay && "pointer-events-none opacity-50"
                    )}
                  >
                    <Label>End Time</Label>
                    <Select
                      value={field.state.value || ""}
                      onValueChange={field.handleChange}
                      disabled={allDay}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="" />
                      </SelectTrigger>
                      <SelectPopup alignItemWithTrigger={false}>
                        {Array.from({ length: 48 }).map((_, i) => {
                          const hour = Math.floor(i / 2);
                          const minute = i % 2 === 0 ? "00" : "30";
                          const timeStr = `${hour.toString().padStart(2, "0")}:${minute}`;
                          return (
                            <SelectItem key={timeStr} value={timeStr}>
                              {timeStr}
                            </SelectItem>
                          );
                        })}
                      </SelectPopup>
                    </Select>
                  </div>
                )}
              />
            )}
          />
        </div>

        {/* All Day Switch */}
        <div className="mt-2 flex items-center gap-2">
          <form.Field name="all_day">
            {(field) => (
              <>
                <Switch
                  id="all-day"
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="all-day" className="cursor-pointer">
                    All day
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    The task will be scheduled for the whole day
                  </p>
                </div>
              </>
            )}
          </form.Field>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <form.Field name="is_priority">
            {(field) => (
              <>
                <Switch
                  id="is-priority"
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="is-priority" className="cursor-pointer">
                    Priority
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Mark this task as a priority
                  </p>
                </div>
              </>
            )}
          </form.Field>
        </div>
      </div>

      {/* Color */}
      <form.Field
        name="color"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="color">Color</Label>
            <RadioGroup
              className="flex flex-row gap-2"
              onValueChange={(val) =>
                field.handleChange(val === "default" ? null : val)
              }
              value={field.state.value || "default"}
            >
              {colorOptions.map((c) => (
                <Label
                  key={c.label}
                  htmlFor={`color-${c.value}`}
                  title={c.label}
                  className={cn(
                    "flex cursor-pointer items-center justify-center rounded-full border-transparent transition-all",
                    field.state.value === c.value &&
                      "ring-2 ring-ring ring-offset-2",
                    c.bgClass
                  )}
                >
                  <RadioGroupItem
                    id={`color-${c.value}`}
                    value={c.value}
                    className="sr-only"
                  />
                  <span className={cn("size-6 rounded-full", c.bgClass)} />
                </Label>
              ))}
            </RadioGroup>
          </div>
        )}
      />
    </div>
  );

  const FormSubmitButton = (
    <form.Subscribe
      selector={(state) => [state.canSubmit, state.isSubmitting]}
      children={([canSubmit, isSubmitting]) => (
        <Button
          type="submit"
          disabled={!canSubmit || isSubmitting}
          className="w-auto"
        >
          {isSubmitting ? (
            <>
              <Spinner />
              Saving...
            </>
          ) : (
            "Simpan Task"
          )}
        </Button>
      )}
    />
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    form.handleSubmit();
  };

  return (
    <>
      <ResponsiveDialog
        open={open}
        onOpenChange={setOpen}
        title={isEditing ? "Edit Task" : "New Task"}
        description={
          isEditing
            ? "Update your task details."
            : "Create a new task to track your progress."
        }
        onSubmit={handleFormSubmit}
        className="max-w-md"
        footer={
          <div className="flex w-full items-center">
            {isEditing && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="mr-auto text-destructive hover:text-destructive-foreground"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <IconTrash />
              </Button>
            )}
            <div
              className={cn(
                "flex w-fit flex-1 items-center justify-end gap-3.5 md:flex-none",
                !isEditing && "w-full"
              )}
            >
              <ResponsiveDialogClose
                render={<Button variant="ghost">Cancel</Button>}
              />
              {FormSubmitButton}
            </div>
          </div>
        }
      >
        {FormFieldsContext}
      </ResponsiveDialog>

      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        title="Hapus Task?"
        description={`Anda yakin ingin menghapus task "${task?.name}"?`}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={async () => {
          if (task?.id) {
            await deleteTask(task.id);
            toastManager.add({ title: "Task deleted successfully" });
          }
          setIsDeleteDialogOpen(false);
          setOpen(false);
        }}
      />
    </>
  );
}
