"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

export function MonthlyBarChart({
  transactions = [],
}: {
  transactions?: any[];
}) {
  const [timeRange, setTimeRange] = React.useState("all");

  const chartData = React.useMemo(() => {
    const monthlyData: Record<
      string,
      { month: string; income: number; expense: number; sortKey: number }
    > = {};

    // Menggunakan dummy data untuk melihat tampilan seluruh bulan
    const dummyTransactions = [
      { date: "2024-01-15", amount: 5000, type: "income" },
      { date: "2024-01-20", amount: 3000, type: "expense" },
      { date: "2024-02-15", amount: 5500, type: "income" },
      { date: "2024-02-20", amount: 3200, type: "expense" },
      { date: "2024-03-15", amount: 4800, type: "income" },
      { date: "2024-03-20", amount: 4000, type: "expense" },
      { date: "2024-04-15", amount: 6000, type: "income" },
      { date: "2024-04-20", amount: 3500, type: "expense" },
      { date: "2024-05-15", amount: 5200, type: "income" },
      { date: "2024-05-20", amount: 3100, type: "expense" },
      { date: "2024-06-15", amount: 5800, type: "income" },
      { date: "2024-06-20", amount: 4200, type: "expense" },
      { date: "2024-07-15", amount: 6100, type: "income" },
      { date: "2024-07-20", amount: 3800, type: "expense" },
      { date: "2024-08-15", amount: 5900, type: "income" },
      { date: "2024-08-20", amount: 4100, type: "expense" },
      { date: "2024-09-15", amount: 6300, type: "income" },
      { date: "2024-09-20", amount: 3900, type: "expense" },
      { date: "2024-10-15", amount: 6500, type: "income" },
      { date: "2024-10-20", amount: 4500, type: "expense" },
      { date: "2024-11-15", amount: 6200, type: "income" },
      { date: "2024-11-20", amount: 4000, type: "expense" },
      { date: "2024-12-15", amount: 7000, type: "income" },
      { date: "2024-12-20", amount: 5000, type: "expense" },
    ];

    const dataToProcess = transactions; // Ganti ini kembali ke `transactions` jika ingin menggunakan data asli

    if (dataToProcess && dataToProcess.length > 0) {
      dataToProcess.forEach((t) => {
        if (!t.date || !t.amount) return;
        const date = new Date(t.date);

        const month = date.getMonth();
        if (timeRange === "h1" && month > 5) return;
        if (timeRange === "h2" && month < 6) return;

        const monthKey = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`; // e.g., 2024-05

        const monthLabel = date.toLocaleString("en-US", {
          month: "short",
          year: "numeric",
        });

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = {
            month: monthLabel,
            income: 0,
            expense: 0,
            sortKey: date.getTime(),
          };
        }

        if (t.type === "income") {
          monthlyData[monthKey].income += Number(t.amount);
        } else if (t.type === "expense") {
          monthlyData[monthKey].expense += Number(t.amount);
        }
      });
    }

    return Object.values(monthlyData)
      .sort((a, b) => a.sortKey - b.sortKey)
      .map((item) => ({
        month: item.month,
        income: item.income,
        expense: item.expense,
      }));
  }, [transactions, timeRange]);

  const chartConfig = {
    income: {
      label: "Income",
      color: "var(--chart-2)", // Emerald/green color in globals.css
    },
    expense: {
      label: "Expense",
      color: "var(--chart-5)", // Rose/red color in globals.css
    },
  } satisfies ChartConfig;

  return (
    <Card className="@container/card h-full rounded-none border-none bg-transparent before:rounded-none">
      <CardHeader className="my-0.5 flex flex-row items-center justify-between">
        <div className="flex flex-col gap-1">
          <CardTitle>Income & Expense</CardTitle>
          <CardDescription>
            {timeRange === "all"
              ? "All Months"
              : timeRange === "h1"
                ? "Jan - Jun"
                : "Jul - Dec"}
          </CardDescription>
        </div>
        <CardAction>
          <Select
            value={timeRange}
            onValueChange={(value) => setTimeRange(value || "all")}
          >
            <SelectTrigger
              className="w-fit"
              size="sm"
              aria-label="Select a range"
            >
              <SelectValue className="text-sm" placeholder="All Months">
                {timeRange === "all"
                  ? "All Months"
                  : timeRange === "h1"
                    ? "Jan - Jun"
                    : "Jul - Dec"}
              </SelectValue>
            </SelectTrigger>
            <SelectPopup alignItemWithTrigger={false}>
              <SelectItem value="all">All Months</SelectItem>
              <SelectItem value="h1">Jan - Jun</SelectItem>
              <SelectItem value="h2">Jul - Dec</SelectItem>
            </SelectPopup>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent>
        {chartData?.length === 0 ? (
          <div className="flex h-full w-full items-center justify-center text-center text-muted-foreground">
            <p className="font-medium">
              Belum ada pendapatan & pengeluaran. Klik “Tambahkan Transaksi”
              untuk memulai.
            </p>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-full max-h-[300px] w-full"
          >
            <BarChart accessibilityLayer data={chartData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={5}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="income"
                fill="var(--color-income)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="expense"
                fill="var(--color-expense)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
