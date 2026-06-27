"use client";

import React, { useEffect } from "react";
import { useTaskStore } from "@/store/task-store";
import { TaskList } from "@/components/dashboard/features/task-manager/my-tasks/task-list";
import {
  IconBriefcase,
  IconCalendar,
  IconClipboardList,
} from "@tabler/icons-react";

export function CalendarView() {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <div className="flex items-center gap-3 pb-4">
        <div>
          <IconCalendar className="size-5 text-primary" />
        </div>
        <h1 className="text-xl font-semibold">Calendar</h1>
      </div>
    </div>
  );
}
