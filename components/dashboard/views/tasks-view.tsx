import { TasksView } from "@/components/dashboard/features/task-manager/my-tasks/my-tasks-view";
import { Card } from "@/components/ui/card";
import { Frame, FramePanel } from "@/components/ui/frame";
import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import { CalendarView } from "../features/task-manager/calendar/calendar-view";
import { GoalsView } from "../features/task-manager/goals/goals-view";
import { ProjectsOverview } from "../features/task-manager/project/projects-overview";

export function TasksManagerView() {
  const hariIni = new Date();

  const formatIndonesia = format(hariIni, "EEEE, MMMM d yyyy", {
    locale: enUS,
  });

  return (
    <div>
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex w-full flex-row items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-medium tracking-normal">
              Good Morning, Jimmy 👋
            </h1>
            <p className="text-sm font-medium text-muted-foreground">
              {formatIndonesia} • Three things need your attention Today
            </p>
          </div>
          {/* <GlobalActionButtons accounts={accounts} categories={categories} /> */}
        </div>
      </div>
    </div>
  );
}
