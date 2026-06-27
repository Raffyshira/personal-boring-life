import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

type BudgetHeaderProps = {
  displayMonth: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
};

export function BudgetHeader({
  displayMonth,
  onPrevMonth,
  onNextMonth,
}: BudgetHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold">Budgeting</h1>
        <p className="text-sm text-muted-foreground">
          Atur batas pengeluaran Anda.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-lg border bg-card p-1">
        <Button variant="ghost" size="icon" onClick={onPrevMonth}>
          <IconChevronLeft className="size-4" />
        </Button>
        <div className="w-32 text-center font-medium">{displayMonth}</div>
        <Button variant="ghost" size="icon" onClick={onNextMonth}>
          <IconChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
