import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Progress,
  ProgressTrack,
  ProgressIndicator,
} from "@/components/ui/progress";
import { formatRupiah } from "@/lib/utils";

type BudgetSummaryCardProps = {
  totalSpent: number;
  totalBudget: number;
  totalProgress: number;
};

export function BudgetSummaryCard({
  totalSpent,
  totalBudget,
  totalProgress,
}: BudgetSummaryCardProps) {
  return (
    <Card>
      <CardContent className="flex h-full flex-col justify-center p-5">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Total Pengeluaran vs Budget Aktif</span>
            <span>
              {formatRupiah(totalSpent)} / {formatRupiah(totalBudget)}
            </span>
          </div>
          <Progress value={Math.min(totalProgress, 100)} className="h-4">
            <ProgressTrack className="h-4">
              <ProgressIndicator
                className={
                  totalProgress > 100
                    ? "bg-destructive"
                    : totalProgress > 80
                      ? "bg-amber-500"
                      : ""
                }
              />
            </ProgressTrack>
          </Progress>
          <div className="mt-1 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Hanya menghitung dari kategori yang dibudgetkan.
            </p>
            <p className="text-right text-xs font-medium text-muted-foreground">
              {totalProgress.toFixed(1)}% Terpakai
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
