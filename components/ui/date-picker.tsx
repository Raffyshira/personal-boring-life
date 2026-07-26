"use client";

import React, { useState, useEffect } from "react";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  id?: string;
  name?: string;
  defaultValue?: string | null;
  placeholder?: string;
}

export function DatePicker({
  id,
  name,
  defaultValue,
  placeholder = "Pick a date",
}: DatePickerProps) {
  const [date, setDate] = useState<Date | undefined>(
    defaultValue ? new Date(defaultValue) : undefined
  );
  const [open, setOpen] = useState(false);

  // Sync state if defaultValue changes
  useEffect(() => {
    if (defaultValue) {
      setDate(new Date(defaultValue));
    } else {
      setDate(undefined);
    }
  }, [defaultValue]);

  return (
    <>
      <input
        type="hidden"
        name={name}
        value={date ? format(date, "yyyy-MM-dd") : ""}
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          className={cn(
            "w-full justify-start text-left font-normal bg-background px-3 h-9 sm:h-8",
            !date && "text-muted-foreground"
          )}
          render={<Button variant="outline" />}
        >
          <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
          {date ? format(date, "PPP") : <span>{placeholder}</span>}
        </PopoverTrigger>
        <PopoverPopup align="start" className="w-auto p-0 z-50">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              setDate(d);
              setOpen(false);
            }}
          />
        </PopoverPopup>
      </Popover>
    </>
  );
}
