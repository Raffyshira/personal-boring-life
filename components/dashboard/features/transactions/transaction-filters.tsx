"use client";

import React, { useState } from "react";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { DateRange } from "react-day-picker";

export type FilterState = {
  datePreset: string;
  dateRange: DateRange | undefined;
  categories: string[];
  accounts: string[];
};

type TransactionFiltersProps = {
  categories: any[];
  accounts: any[];
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
};

export function TransactionFilters({
  categories,
  accounts,
  filters,
  onFiltersChange,
}: TransactionFiltersProps) {
  const [open, setOpen] = useState(false);

  const handlePresetChange = (value: string | null) => {
    if (!value) return;

    let newRange: DateRange | undefined = undefined;
    const today = new Date();

    if (value === "this_month") {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      newRange = { from: firstDay, to: today };
    } else if (value === "last_month") {
      const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastDay = new Date(today.getFullYear(), today.getMonth(), 0);
      newRange = { from: firstDay, to: lastDay };
    } else if (value === "this_year") {
      const firstDay = new Date(today.getFullYear(), 0, 1);
      newRange = { from: firstDay, to: today };
    }

    onFiltersChange({
      ...filters,
      datePreset: value,
      dateRange: value === "custom" ? filters.dateRange : newRange,
    });
  };

  const toggleCategory = (categoryId: string) => {
    const newCategories = filters.categories.includes(categoryId)
      ? filters.categories.filter((id) => id !== categoryId)
      : [...filters.categories, categoryId];
    onFiltersChange({ ...filters, categories: newCategories });
  };

  const toggleAccount = (accountId: string) => {
    const newAccounts = filters.accounts.includes(accountId)
      ? filters.accounts.filter((id) => id !== accountId)
      : [...filters.accounts, accountId];
    onFiltersChange({ ...filters, accounts: newAccounts });
  };

  const activeFilterCount =
    (filters.datePreset !== "all" ? 1 : 0) +
    (filters.categories.length > 0 ? 1 : 0) +
    (filters.accounts.length > 0 ? 1 : 0);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button variant="outline" className="relative gap-2 bg-background">
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>
        }
      />
      <PopoverContent align="end" className="w-80 p-4" sideOffset={8}>
        <div className="grid gap-6">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">Date Range</h4>
            <Select
              value={filters.datePreset}
              onValueChange={handlePresetChange}
            >
              <SelectTrigger>
                <SelectValue
                  className="capitalize"
                  placeholder="Select Date Range"
                />
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="this_month">This Month</SelectItem>
                <SelectItem value="last_month">Last Month</SelectItem>
                <SelectItem value="this_year">This Year</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectPopup>
            </Select>

            {filters.datePreset === "custom" && (
              <div className="flex justify-center rounded-md border pt-2">
                <Calendar
                  mode="range"
                  selected={filters.dateRange}
                  onSelect={(range) =>
                    onFiltersChange({ ...filters, dateRange: range })
                  }
                  numberOfMonths={1}
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h4 className="leading-none font-medium">Categories</h4>
            <div className="grid max-h-32 grid-cols-2 gap-2 overflow-y-auto pt-1">
              {categories.map((c) => (
                <Label
                  key={c.id}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={filters.categories.includes(c.id)}
                    onCheckedChange={() => toggleCategory(c.id)}
                  />
                  <span className="truncate">{c.name}</span>
                </Label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="leading-none font-medium">Accounts</h4>
            <div className="grid max-h-32 grid-cols-2 gap-2 overflow-y-auto pt-1">
              {accounts.map((a) => (
                <Label
                  key={a.id}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={filters.accounts.includes(a.id)}
                    onCheckedChange={() => toggleAccount(a.id)}
                  />
                  <span className="truncate">{a.name}</span>
                </Label>
              ))}
            </div>
          </div>

          <div className="mt-2 flex justify-end border-t pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                onFiltersChange({
                  datePreset: "all",
                  dateRange: undefined,
                  categories: [],
                  accounts: [],
                })
              }
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
