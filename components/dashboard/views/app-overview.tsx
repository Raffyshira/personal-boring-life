"use client";
import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { cn } from "@/lib/utils";
import {
  SummaryCards,
  ChartAreaInteractive,
  MonthlyBarChart,
} from "@/components/dashboard/features/analytics";
import { RecentTransactions } from "@/components/dashboard/features/transactions";
import { UpcomingBillsWidget } from "@/components/dashboard/features/subscriptions/upcoming-bills-widget";
import { HabitWidget } from "@/components/dashboard/features/habits/habit-widget";
import { GlobalActionButtons } from "@/components/dashboard/shared/actions-button";
import { useAuth } from "@/providers/auth-providers";

import { format, isToday, isTomorrow, isPast, parseISO } from "date-fns";
import { enUS } from "date-fns/locale";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TodaysSchedule } from "@/components/dashboard/features/my-tasks/todays-schedule";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  IconCheck,
  IconClock,
  IconStar,
  IconCircleCheckFilled,
  IconArrowRight,
  IconCalendarEvent,
  IconPointFilled,
} from "@tabler/icons-react";

type AppDashboardProps = {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  accounts: {
    id: string;
    name: string;
    type: string;
    balance: number;
  }[];
  transactions: any[];
  categories: any[];
  subscriptions: any[];
  jobs: any[];
  tasks: any[];
  habits: any[];
};

export function AppDashboard({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  accounts,
  transactions,
  categories,
  subscriptions,
  jobs,
  tasks,
  habits,
}: AppDashboardProps) {
  const { user } = useAuth();
  const [userName, setUserName] = useState<string>(
    user?.user_metadata?.name || user?.email?.split("@")[0] || "User"
  );

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data?.username) setUserName(data.username);
      });
  }, [user]);

  const hariIni = new Date();
  const formatIndonesia = format(hariIni, "EEEE, MMMM yyyy", {
    locale: enUS,
  });

  // ==========================================
  // TASKS LOGIC (Migrated from tasks-overview)
  // ==========================================
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((t) => t.status === "todo").length;
  const inProgressTasks = tasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;

  const topPriorityTask = useMemo(() => {
    const activeTasks = tasks.filter((t) => t.status !== "completed");
    if (activeTasks.length === 0) return null;
    return activeTasks.sort((a, b) => {
      if (a.priority === "high" && b.priority !== "high") return -1;
      if (a.priority !== "high" && b.priority === "high") return 1;
      const dateA = a.due_date ? new Date(a.due_date).getTime() : Infinity;
      const dateB = b.due_date ? new Date(b.due_date).getTime() : Infinity;
      return dateA - dateB;
    })[0];
  }, [tasks]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== "completed" && t.due_date)
      .sort(
        (a, b) =>
          new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime()
      )
      .slice(0, 5);
  }, [tasks]);

  const todayEvents = useMemo(() => {
    return tasks
      .filter((t: any) => t.start_date && t.due_date)
      .map((t: any) => {
        const start = new Date(t.start_date);
        if (!t.all_day && t.start_time) {
          const [sh, sm] = t.start_time.split(":");
          start.setHours(parseInt(sh, 10), parseInt(sm, 10), 0);
        }
        const end = new Date(t.due_date);
        if (!t.all_day && t.end_time) {
          const [eh, em] = t.end_time.split(":");
          end.setHours(parseInt(eh, 10), parseInt(em, 10), 0);
        }
        return {
          id: t.id,
          title: t.name,
          start,
          end,
          color: t.color || "sky",
          status: t.status,
          priority: t.priority,
          allDay: t.all_day ?? false,
        };
      })
      .filter((e: any) => isToday(e.start));
  }, [tasks]);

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

  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* Header Info */}
      <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <p className="mb-2 text-sm font-medium text-foreground">
            {formatIndonesia}
          </p>
          <h1 className="text-3xl leading-tight font-semibold">
            Hello, {userName} <span className="text-3xl">👋</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Ready to Achieve Great Things ?
          </p>
        </div>
      </div>

      {/* Primary Financial Overview Grid */}
      <div
        className={cn(
          "grid grid-cols-1 gap-px bg-border p-px lg:grid-cols-4",
          "*:min-h-48 *:w-full *:bg-background/90"
        )}
      >
        <SummaryCards
          totalBalance={totalBalance}
          monthlyIncome={monthlyIncome}
          monthlyExpense={monthlyExpense}
          accounts={accounts}
          transactions={transactions}
          jobs={jobs}
          tasks={tasks}
        />

        <div className="col-span-1 flex min-h-114! flex-col justify-center lg:col-span-1">
          <ChartAreaInteractive transactions={transactions} />
        </div>
        <div className="col-span-1 flex min-h-114! flex-col justify-center lg:col-span-1">
          <MonthlyBarChart transactions={transactions} />
        </div>
        <div className="col-span-1 min-h-92! lg:col-span-2">
          <RecentTransactions
            transactions={transactions}
            accounts={accounts}
            categories={categories}
          />
        </div>

        {/* Today's Schedule inside the Grid */}
        <div className="col-span-1 min-h-92! lg:col-span-2">
          <Card className="@container/card h-full rounded-none border-none bg-transparent before:rounded-none">
            <CardHeader className="gap-1 border-b p-5">
              <CardTitle className="text-lg font-semibold">
                Today's Schedule
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {format(hariIni, "EEEE, MMMM d")} &middot; You have{" "}
                {todayEvents.length} active events today.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea
                className="relative h-[400px] overflow-y-auto"
                scrollFade
              >
                <TodaysSchedule events={todayEvents} onEventSelect={() => {}} />
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-1 min-h-92! lg:col-span-1">
          <UpcomingBillsWidget subscriptions={subscriptions} />
        </div>

        {/* Upcoming Tasks inside the Grid */}
        <div className="col-span-1 min-h-92! lg:col-span-1">
          <Card className="@container/card h-full rounded-none border-none bg-transparent before:rounded-none">
            <CardHeader className="border-b pt-5 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                <IconCalendarEvent className="size-5 text-muted-foreground" />
                Upcoming Deadlines
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              {upcomingTasks.length > 0 ? (
                <div className="divide-y">
                  {upcomingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex cursor-pointer items-center justify-between p-4 transition-colors hover:bg-muted/50"
                      onClick={() => {}}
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
                            : task.due_date &&
                                isTomorrow(parseISO(task.due_date))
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
        </div>

        {/* Habit Widget */}
        <div className="col-span-1 min-h-92! lg:col-span-1">
          <HabitWidget habits={habits} />
        </div>
      </div>
    </div>
  );
}
