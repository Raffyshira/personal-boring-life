"use client";

import { useTransition, useState } from "react";
import { format } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { IconFlame, IconActivity, IconPlus } from "@tabler/icons-react";
import { toggleHabitCompletion, createHabit } from "@/app/actions/habits";
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
} from "@/components/dashboard/shared/responsive-dialog";

type HabitWidgetProps = {
  habits: any[];
};

export function HabitWidget({ habits }: HabitWidgetProps) {
  const [isPending, startTransition] = useTransition();
  const [newHabitName, setNewHabitName] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  const handleToggle = (habitId: string, isCurrentlyCompleted: boolean) => {
    startTransition(async () => {
      await toggleHabitCompletion(habitId, todayStr, !isCurrentlyCompleted);
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const name = newHabitName.trim();
    setNewHabitName("");
    setIsOpen(false);

    startTransition(async () => {
      await createHabit(name);
    });
  };

  return (
    <Card className="@container/card h-full rounded-none border-none bg-transparent before:rounded-none">
      <CardHeader className="flex flex-row items-center justify-between border-b p-5 pb-4">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <IconActivity className="size-5 text-muted-foreground" />
          Today's Habits
        </CardTitle>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => setIsOpen(true)}
        >
          <IconPlus className="size-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        {habits.length > 0 ? (
          <div className="divide-y">
            {habits.map((habit) => {
              // Check if completed today
              const isCompletedToday = habit.habit_logs?.some(
                (log: any) => log.completed_date === todayStr
              );

              // Calculate basic streak (just counting total completions for now to keep it simple)
              const totalCompletions = habit.habit_logs?.length || 0;

              return (
                <div
                  key={habit.id}
                  className="flex items-center justify-between border-b p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <Checkbox
                      checked={isCompletedToday}
                      onCheckedChange={() =>
                        handleToggle(habit.id, isCompletedToday)
                      }
                      disabled={isPending}
                      className="size-5"
                    />
                    <div className="flex flex-col overflow-hidden">
                      <span
                        className={`truncate font-medium ${
                          isCompletedToday
                            ? "text-muted-foreground line-through"
                            : ""
                        }`}
                      >
                        {habit.name}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <IconFlame className="size-3 text-orange-500" />
                        {totalCompletions} times done
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No habits created yet.
          </div>
        )}
      </CardContent>

      <ResponsiveDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Create New Habit"
        description="Add a new daily habit to track."
        onSubmit={handleCreate}
        footer={
          <>
            <ResponsiveDialogClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
              }
            />
            <Button
              type="submit"
              disabled={isPending || !newHabitName.trim()}
              className="w-full sm:w-auto"
            >
              Create Habit
            </Button>
          </>
        }
      >
        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Input
              id="habitName"
              placeholder="e.g. Drink 2L of Water"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              disabled={isPending}
              autoFocus
            />
          </div>
        </div>
      </ResponsiveDialog>
    </Card>
  );
}
