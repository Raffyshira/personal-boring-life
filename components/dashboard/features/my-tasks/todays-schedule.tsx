import { CalendarEvent } from "./tasks-calendar/utils/types";

interface TodaysScheduleProps {
  events: CalendarEvent[];
  onEventSelect: (event: CalendarEvent) => void;
}

export function TodaysSchedule({ events, onEventSelect }: TodaysScheduleProps) {
  if (events.length === 0) {
    return (
      <div className="flex h-[400px] items-center justify-center text-center text-sm text-muted-foreground">
        No events scheduled for today.
      </div>
    );
  }

  const colorMap: Record<string, string> = {
    sky: "bg-sky-200 dark:bg-sky-900/50",
    rose: "bg-rose-200 dark:bg-rose-900/50",
    amber: "bg-amber-200 dark:bg-amber-900/50",
    emerald: "bg-emerald-200 dark:bg-emerald-900/50",
    indigo: "bg-indigo-200 dark:bg-indigo-900/50",
    purple: "bg-purple-200 dark:bg-purple-900/50",
  };

  const sortedEvents = [...events].sort(
    (a, b) => a.start.getTime() - b.start.getTime()
  );

  return (
    <div className="flex flex-col">
      {sortedEvents.map((event) => {
        const duration = Math.round(
          (event.end.getTime() - event.start.getTime()) / 60000
        );
        const colorClass = colorMap[event.color || ""] || "bg-primary/20";

        return (
          <div
            key={event.id}
            onClick={() => onEventSelect(event)}
            className="flex cursor-pointer items-center border-b border-border/40 px-6 py-4 transition-colors last:border-0 hover:bg-muted/30"
          >
            <div className="w-14 shrink-0 text-sm font-medium text-muted-foreground">
              {event.start.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })}
            </div>

            <div
              className={`mr-5 h-10 w-1 shrink-0 rounded-full ${colorClass}`}
            />

            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="truncate text-sm font-medium">{event.title}</div>
              <div className="mt-0.5 truncate text-xs text-muted-foreground">
                {event.allDay ? "All day" : `${duration} min`} &middot;{" "}
                {event.status?.replace("_", " ")}
              </div>
            </div>

            <div className="ml-4 shrink-0 text-xs font-semibold capitalize">
              {event.priority === "high"
                ? "Deadline"
                : event.priority || "Task"}
            </div>
          </div>
        );
      })}
    </div>
  );
}
