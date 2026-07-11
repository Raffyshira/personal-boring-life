"use client";

import { useMemo } from "react";
import { format, isToday, isTomorrow, isPast, parseISO } from "date-fns";
import { TaskWithRelations } from "@/types/task";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  IconCheck,
  IconClock,
  IconStar,
  IconCircleCheckFilled,
  IconArrowRight,
  IconCalendarEvent,
  IconPointFilled,
  IconPlus,
} from "@tabler/icons-react";
import { DayView } from "../features/task-manager/my-tasks/tasks-calendar/view/day-view";
import { CalendarEvent } from "../features/task-manager/my-tasks/tasks-calendar/utils/types";
import { useTaskStore } from "@/store/task-store";
import { AgendaView } from "../features/task-manager/my-tasks/tasks-calendar";
import { TodaysSchedule } from "../features/task-manager/my-tasks/todays-schedule";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface TasksOverviewProps {
  tasks: TaskWithRelations[];
  onTaskClick: (task: TaskWithRelations) => void;
}

export function TasksOverview({ tasks, onTaskClick }: TasksOverviewProps) {
  const { updateTask } = useTaskStore();
  // Stats
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((t) => t.status === "todo").length;
  const inProgressTasks = tasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;

  // Find Top Priority Task
  const topPriorityTask = useMemo(() => {
    const activeTasks = tasks.filter((t) => t.status !== "completed");
    if (activeTasks.length === 0) return null;

    // Prioritize by high priority, then by earliest due date
    return activeTasks.sort((a, b) => {
      if (a.priority === "high" && b.priority !== "high") return -1;
      if (a.priority !== "high" && b.priority === "high") return 1;

      const dateA = a.due_date ? new Date(a.due_date).getTime() : Infinity;
      const dateB = b.due_date ? new Date(b.due_date).getTime() : Infinity;
      return dateA - dateB;
    })[0];
  }, [tasks]);

  // Upcoming Tasks (Sorted by due date ascending)
  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== "completed" && t.due_date)
      .sort(
        (a, b) =>
          new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime()
      )
      .slice(0, 5);
  }, [tasks]);

  // Recent Activity (Sorted by created_at descending)
  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 10);
  }, [tasks]);

  const todayDate = format(new Date(), "EEEE, MMMM d, yyyy");

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-rose-500 bg-rose-500/10 border-rose-500/20";
      case "low":
        return "text-sky-500 bg-sky-500/10 border-sky-500/20";
      default:
        return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <IconCircleCheckFilled className="size-4 text-emerald-500" />;
      case "in_progress":
        return <IconClock className="size-4 text-amber-500" />;
      default:
        return (
          <div className="size-4 rounded-full border-2 border-muted-foreground/30" />
        );
    }
  };

  const formatDueDate = (dateString?: string | null) => {
    if (!dateString) return "No due date";
    const date = parseISO(dateString);
    if (isToday(date)) return `Today, ${format(date, "HH:mm")}`;
    if (isTomorrow(date)) return `Tomorrow, ${format(date, "HH:mm")}`;
    if (isPast(date)) return `Overdue, ${format(date, "MMM d")}`;
    return format(date, "MMM d, HH:mm");
  };

  // Maps tasks to CalendarEvent
  const calendarEvents = useMemo(() => {
    return tasks
      .filter((t) => t.start_date && t.due_date)
      .map((t) => {
        const start = new Date(t.start_date!);
        if (!t.all_day && t.start_time) {
          const [sh, sm] = t.start_time.split(":");
          start.setHours(parseInt(sh, 10), parseInt(sm, 10), 0);
        }

        const end = new Date(t.due_date!);
        if (!t.all_day && t.end_time) {
          const [eh, em] = t.end_time.split(":");
          end.setHours(parseInt(eh, 10), parseInt(em, 10), 0);
        }

        return {
          id: t.id,
          title: t.name,
          start,
          end,
          color: (t.color as any) || "sky",
          status: t.status,
          priority: t.priority,
          allDay: t.all_day ?? false,
        } as CalendarEvent;
      });
  }, [tasks]);

  const unscheduledToday = useMemo(() => {
    return tasks.filter((t) => {
      if (t.status === "completed") return false;
      if (!t.due_date) return false;
      if (t.start_time && t.end_time) return false;
      return isToday(parseISO(t.due_date));
    });
  }, [tasks]);

  return (
    <div className="flex flex-col gap-4 pb-8">
      {/* Header & Stats */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
            Task Overview <span className="text-2xl">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            {todayDate} &middot; You have{" "}
            {tasks.filter((t) => t.status !== "completed").length} active tasks
            today.
          </p>
        </div>

        <div className="mt-2 flex w-fit flex-wrap items-center gap-3 rounded-xl border p-2">
          <Badge
            variant="secondary"
            className="rounded-full bg-secondary/50 px-3 py-1.5 text-sm font-medium"
          >
            <IconClock className="mr-2 size-4" />
            <span className="mr-1 font-bold">{totalTasks}</span> total
          </Badge>
          <Separator orientation="vertical" />
          <Badge
            variant="secondary"
            className="rounded-full bg-secondary/50 px-3 py-1.5 text-sm font-medium"
          >
            <div className="mr-2 size-3 rounded-full border-2 border-muted-foreground/50" />
            <span className="mr-1 font-bold">{todoTasks}</span> to do
          </Badge>
          <Separator orientation="vertical" />
          <Badge
            variant="secondary"
            className="rounded-full bg-secondary/50 px-3 py-1.5 text-sm font-medium"
          >
            <IconClock className="mr-2 size-4 text-amber-500" />
            <span className="mr-1 font-bold">{inProgressTasks}</span> in
            progress
          </Badge>
          <Separator orientation="vertical" />
          <Badge
            variant="secondary"
            className="rounded-full bg-secondary/50 px-3 py-1.5 text-sm font-medium"
          >
            <IconCheck className="mr-2 size-4 text-emerald-500" />
            <span className="mr-1 font-bold">{completedTasks}</span> completed
          </Badge>
        </div>
      </div>

      {/* Top Priority Banner */}
      {topPriorityTask && (
        <Card className="overflow-hidden rounded-xl border-border shadow-sm">
          <CardContent className="p-0">
            <div className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="text-amber-600` flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/50 ring-2 ring-muted ring-offset-2 dark:bg-amber-900/30 dark:text-amber-500">
                  <IconStar className="size-6 fill-current" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-500">
                    Top Priority Task
                    {topPriorityTask.due_date && (
                      <>
                        <IconPointFilled className="size-2 opacity-50" />
                        {isPast(parseISO(topPriorityTask.due_date)) ? (
                          <span className="text-rose-500">OVERDUE</span>
                        ) : (
                          <span>
                            DUE{" "}
                            {formatDueDate(
                              topPriorityTask.due_date
                            ).toUpperCase()}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <h3 className="text-xl leading-tight font-semibold">
                    {topPriorityTask.name}
                  </h3>
                  <p className="line-clamp-1 text-sm text-muted-foreground">
                    {topPriorityTask.description || "No description provided."}
                  </p>
                </div>
              </div>
              <Button
                className="shrink-0 rounded-full"
                onClick={() => onTaskClick(topPriorityTask)}
              >
                Review now
                <IconArrowRight className="ml-2 size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-4">
        {/* Today's Schedule Widget */}
        <Card className="rounded-xl shadow-sm">
          <CardHeader className="gap-1 border-b p-5">
            <CardTitle className="text-lg font-semibold">
              Today's Schedule
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {calendarEvents.filter((e) => isToday(e.start)).length} events
              &middot; {format(new Date(), "EEEE, MMMM d")}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea
              className="relative h-[400px] overflow-y-auto"
              scrollFade
            >
              <TodaysSchedule
                events={calendarEvents.filter((e) => isToday(e.start))}
                onEventSelect={(e) => {
                  const t = tasks.find((t) => t.id === e.id);
                  if (t) onTaskClick(t);
                }}
              />
            </ScrollArea>
          </CardContent>
        </Card>
        <Card className="rounded-xl shadow-sm">
          <CardHeader className="gap-1 border-b p-5">
            <CardTitle className="text-lg font-semibold">
              Recently Added
            </CardTitle>
            <CardDescription>
              Discover your recently added tasks.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {recentTasks.length > 0 ? (
              <ScrollArea
                className="relative h-[400px] overflow-y-auto"
                scrollFade
              >
                <div className="divide-y">
                  {recentTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex cursor-pointer items-start gap-4 p-4 transition-colors hover:bg-muted/50"
                      onClick={() => onTaskClick(task)}
                    >
                      <Avatar className="mt-0.5 size-8">
                        <AvatarImage
                          src={`https://avatar.vercel.sh/${task.name}.png`}
                        />
                        <AvatarFallback>
                          {task.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col gap-1 overflow-hidden">
                        <div className="text-sm">
                          <span className="font-medium text-foreground">
                            New task added:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {task.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>
                            {format(new Date(task.created_at), "MMM d, yyyy")}
                          </span>
                          <IconPointFilled className="size-2 opacity-50" />
                          <Badge
                            variant="outline"
                            className={`h-5 border px-1.5 text-[10px] uppercase ${getPriorityColor(task.priority)}`}
                          >
                            {task.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No recent activity.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Two Columns Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Tasks */}
        <Card className="shadow-sm">
          <CardHeader className="border-b pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <IconCalendarEvent className="size-5 text-muted-foreground" />
              Upcoming Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {upcomingTasks.length > 0 ? (
              <div className="divide-y">
                {upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-muted/50"
                    onClick={() => onTaskClick(task)}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="mt-0.5 shrink-0">
                        {getStatusIcon(task.status)}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="truncate font-medium">
                          {task.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {task.project_id ? "Project Task" : "Personal Task"}{" "}
                          &middot; {task.priority} priority
                        </span>
                      </div>
                    </div>
                    <div className="ml-4 shrink-0 text-right">
                      <div className="text-sm font-medium">
                        {task.due_date
                          ? format(parseISO(task.due_date), "HH:mm")
                          : "-"}
                      </div>
                      <div
                        className={`text-xs ${task.due_date && isPast(parseISO(task.due_date)) ? "text-rose-500" : "text-muted-foreground"}`}
                      >
                        {task.due_date && isToday(parseISO(task.due_date))
                          ? "Today"
                          : task.due_date && isTomorrow(parseISO(task.due_date))
                            ? "Tomorrow"
                            : task.due_date
                              ? format(parseISO(task.due_date), "MMM d")
                              : "No Date"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No upcoming deadlines.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
      </div>
    </div>
  );
}
