"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useTaskStore } from "@/store/task-store";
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
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@/components/ui/drawer";
import { toastManager } from "@/components/ui/toast";

const taskSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string(),
  status: z.enum(["todo", "in_progress", "upcoming", "completed"]),
  priority: z.enum(["low", "normal", "high"]),
  due_date: z.string().nullable(),
});

type Props = {
  task?: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showTrigger?: boolean;
};

export function TaskDialog({
  task,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  showTrigger = false,
}: Props) {
  const isMobile = useMediaQuery("max-md");
  const { updateTask } = useTaskStore();

  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = setControlledOpen || setInternalOpen;
  const isEditing = !!task;

  const form = useForm({
    defaultValues: {
      name: task?.name || "",
      description: task?.description || "",
      status: (task?.status || "todo") as
        | "todo"
        | "in_progress"
        | "upcoming"
        | "completed",
      priority: (task?.priority || "normal") as "low" | "normal" | "high",
      due_date: task?.due_date
        ? new Date(task.due_date).toISOString().split("T")[0]
        : null,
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
          // If the user hasn't specified an explicit status, it defaults to "todo"
          // We need a user_id for creating tasks. useTaskStore doesn't handle user_id directly in createTask,
          // Wait, the API actions handle the auth user ID on the server side! So we just pass the values.
          await useTaskStore
            .getState()
            .createTask({ ...value, project_id: null });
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
  React.useEffect(() => {
    if (open) {
      form.reset();
    }
  }, [open, task?.id]);

  const FormFieldsContext = (
    <div className="flex flex-col gap-6 overflow-y-auto">
      {/* Name */}
      <form.Field
        name="name"
        children={(field) => (
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Task Name</Label>
            <Input
              id="name"
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="E.g., Send email to client"
            />
            {field.state.meta.errors && field.state.meta.errors.length > 0 && (
              <p className="text-sm font-bold text-red-500">
                {field.state.meta.errors
                  .map((e: any) =>
                    typeof e === "string" ? e : e?.message || "Invalid value"
                  )
                  .join(", ")}
              </p>
            )}
          </div>
        )}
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

      {/* Due Date */}
      <form.Field
        name="due_date"
        children={(field) => {
          const dateValue = field.state.value
            ? parseISO(field.state.value)
            : undefined;
          return (
            <div className="flex flex-col gap-2">
              <Label htmlFor="due-date">Due Date</Label>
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
                    format(dateValue, "PPP")
                  ) : (
                    <span>No due date</span>
                  )}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateValue}
                    onSelect={(date) => {
                      if (date) {
                        field.handleChange(format(date, "yyyy-MM-dd"));
                      } else {
                        field.handleChange(null);
                      }
                    }}
                  />
                  <div className="border-t p-2">
                    <Button
                      variant="ghost"
                      className="w-full text-sm text-destructive"
                      onClick={() => field.handleChange(null)}
                    >
                      Clear date
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          );
        }}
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
          className="w-full md:w-auto"
        >
          {isSubmitting ? (
            <>
              <Spinner />
              Saving...
            </>
          ) : (
            "Save Changes"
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

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerPopup showBar>
          <DrawerHeader>
            <DrawerTitle>{isEditing ? "Edit Task" : "New Task"}</DrawerTitle>
            <DrawerDescription>
              {isEditing
                ? "Update your task details."
                : "Create a new task to track your progress."}
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleFormSubmit} className="contents">
            <DrawerPanel>{FormFieldsContext}</DrawerPanel>
            <DrawerFooter>{FormSubmitButton}</DrawerFooter>
          </form>
        </DrawerPopup>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isEditing ? "Edit Task" : "New Task"}
          </DialogTitle>
          <DialogDescription className="-mt-1 font-bold">
            {isEditing
              ? "Update your task details."
              : "Create a new task to track your progress."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleFormSubmit} className="contents">
          <DialogPanel>{FormFieldsContext}</DialogPanel>
          <DialogFooter className="flex justify-end gap-3.5">
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            {FormSubmitButton}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
