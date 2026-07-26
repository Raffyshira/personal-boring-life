import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressTrack,
  ProgressIndicator,
} from "@/components/ui/progress";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { IconDots, IconEdit, IconTrash } from "@tabler/icons-react";
import { formatRupiah } from "@/lib/utils";
import { getDate, getDaysInMonth, isSameMonth } from "date-fns";

type BudgetGroupProps = {
  displayMonth: Date;
  title: string;
  groupKey: string;
  items: any[];
  allocated: number;
  target: number;
  expectedIncome: number;
  spentByCategory: Record<string, number>;
  categories: any[];
  onEditBudget: (budget: any) => void;
  onDeleteBudget: (budget: any) => void;
};

export function BudgetGroup({
  displayMonth,
  title,
  groupKey,
  items,
  allocated,
  target,
  expectedIncome,
  spentByCategory,
  categories,
  onEditBudget,
  onDeleteBudget,
}: BudgetGroupProps) {
  if (items.length === 0 && groupKey === "uncategorized") return null;

  const isOverTarget = target > 0 && allocated > target;

  const now = new Date();
  const isCurrentMonth = isSameMonth(now, displayMonth);
  const isPastMonth = displayMonth < now && !isCurrentMonth;
  
  let pacingPercentage = 0;
  let currentDay = 0;
  const daysInMonth = getDaysInMonth(displayMonth || now);

  if (isPastMonth) {
    pacingPercentage = 100;
    currentDay = daysInMonth;
  } else if (isCurrentMonth) {
    currentDay = getDate(now);
    pacingPercentage = (currentDay / daysInMonth) * 100;
  } else {
    pacingPercentage = 0;
    currentDay = 1;
  }

  return (
    <div className="mb-8 flex flex-col gap-3">
      <div className="flex flex-col justify-between border-b pb-2 sm:flex-row sm:items-end">
        <h3 className="text-lg font-semibold">{title}</h3>
        {groupKey !== "uncategorized" && expectedIncome > 0 && (
          <div className="text-sm">
            <span className="mr-2 text-muted-foreground">
              Target: {formatRupiah(target)}
            </span>
            <span
              className={`font-medium ${
                isOverTarget ? "text-amber-500" : "text-success"
              }`}
            >
              (Dialokasikan: {formatRupiah(allocated)})
            </span>
          </div>
        )}
      </div>

      {isOverTarget && (
        <div className="rounded-md border border-amber-500/20 bg-amber-500/10 p-3 text-sm font-medium text-amber-600 dark:text-amber-400">
          Alokasi kategori Anda ({formatRupiah(allocated)}) melebihi panduan
          target {title} ({formatRupiah(target)}).
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-md border border-dashed py-4 text-center text-sm text-muted-foreground">
          Belum ada budget di grup ini.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((budget) => {
            const spent = spentByCategory[budget.category_id] || 0;
            const limit = Number(budget.amount);
            const progress = limit > 0 ? (spent / limit) * 100 : 0;
            const isOverBudget = progress > 100;
            const category = categories.find(
              (c) => c.id === budget.category_id
            );
            
            const isFixedExpense = category?.is_fixed_expense === true;
            const showPacing = !isFixedExpense && pacingPercentage > 0 && pacingPercentage < 100;
            const isOverPacing = showPacing && progress > pacingPercentage && !isOverBudget;
            const safeToSpend = showPacing ? (limit / daysInMonth) * currentDay : limit;

            return (
              <Card key={budget.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {category?.name || "Unknown"}
                      </span>
                    </div>
                    <Menu>
                      <MenuTrigger
                        render={<Button variant="ghost" size="icon-sm" />}
                      >
                        <IconDots className="size-4" />
                      </MenuTrigger>
                      <MenuPopup align="start">
                        <MenuItem onClick={() => onEditBudget(budget)}>
                          <IconEdit className="mr-2" /> Edit
                        </MenuItem>
                        <MenuItem
                          variant="destructive"
                          onClick={() => onDeleteBudget(budget)}
                        >
                          <IconTrash className="mr-2" /> Hapus
                        </MenuItem>
                      </MenuPopup>
                    </Menu>
                  </div>

                  <div className="mt-4 mb-1.5 flex justify-between text-sm">
                    <span
                      className={
                        isOverBudget
                          ? "font-medium text-destructive"
                          : "text-muted-foreground"
                      }
                    >
                      {formatRupiah(spent)}
                    </span>
                    <span className="font-medium">{formatRupiah(limit)}</span>
                  </div>
                  <Progress value={Math.min(progress, 100)} className="h-2">
                    <ProgressTrack className="h-2" pacingValue={showPacing ? pacingPercentage : undefined}>
                      <ProgressIndicator
                        className={
                          isOverBudget
                            ? "bg-destructive"
                            : isOverPacing 
                              ? "bg-amber-500"
                              : progress > 80 && !showPacing
                                ? "bg-amber-500"
                                : ""
                        }
                      />
                    </ProgressTrack>
                  </Progress>
                  {isOverBudget ? (
                    <p className="mt-1 text-right text-xs font-medium text-destructive">
                      Over budget {formatRupiah(spent - limit)}
                    </p>
                  ) : isOverPacing ? (
                    <p className="mt-1 text-right text-xs font-medium text-amber-500">
                      Batas aman hari ini: {formatRupiah(safeToSpend)}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
