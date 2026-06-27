"use client";

import * as React from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type ChartConfig } from "@/components/evilcharts/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  EvilPieChart,
  Pie,
  Tooltip,
  Legend,
} from "@/components/evilcharts/charts/pie-chart";

export const description = "An interactive pie chart";

const generateDummyData = () => {
  const today = new Date();
  const categories = [
    "Makanan",
    "Transportasi",
    "Entertainment",
    "Sewa",
    "Other",
  ];
  return Array.from({ length: 50 }).map((_, i) => {
    const date = new Date(today);
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    return {
      id: `dummy-${i}`,
      type: "expense",
      date: date.toISOString(),
      category: {
        name: categories[Math.floor(Math.random() * categories.length)],
      },
      amount: Math.floor(Math.random() * 100) + 10,
    };
  });
};

const DUMMY_TRANSACTIONS = generateDummyData();

const BASE_CHART_CONFIG: ChartConfig = {
  makanan: {
    label: "Makanan",
    colors: {
      light: ["#3b82f6"],
      dark: ["#60a5fa"],
    },
  },
  transportasi: {
    label: "Transportasi",
    colors: {
      light: ["#10b981"],
      dark: ["#34d399"],
    },
  },
  entertainment: {
    label: "Entertainment",
    colors: {
      light: ["#f59e0b"],
      dark: ["#fbbf24"],
    },
  },
  sewa: {
    label: "Sewa",
    colors: {
      light: ["#8b5cf6"],
      dark: ["#a78bfa"],
    },
  },
  other: {
    label: "Other",
    colors: {
      light: ["#6b7280"],
      dark: ["#9ca3af"],
    },
  },
};

const FALLBACK_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function ChartAreaInteractive({
  transactions = [],
}: {
  transactions?: any[];
}) {
  const isMobile = useIsMobile();
  const [timeRange, setTimeRange] = React.useState("30d");

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d");
    }
  }, [isMobile]);

  const computedChartData = React.useMemo(() => {
    const categoryMap: Record<
      string,
      { category: string; amount: number; fill: string; key: string }
    > = {};
    const referenceDate = new Date();
    let daysToSubtract = 30;
    if (timeRange === "7d") {
      daysToSubtract = 7;
    }
    const startDate = new Date(referenceDate);
    startDate.setDate(startDate.getDate() - daysToSubtract);
    startDate.setHours(0, 0, 0, 0);

    let totalExpense = 0;

    if (transactions && transactions.length > 0) {
      transactions.forEach((curr: any) => {
        if (curr.type !== "expense") return;

        const date = new Date(curr.date);
        if (date < startDate) return;

        const catName = curr.category?.name || "Uncategorized";
        if (!categoryMap[catName]) {
          const key = catName.toLowerCase().replace(/[^a-z0-9]/g, "");
          const colorIndex = Object.keys(categoryMap).length;
          const baseColor =
            BASE_CHART_CONFIG[key]?.colors?.light?.[0] ||
            FALLBACK_COLORS[colorIndex % FALLBACK_COLORS.length];

          categoryMap[catName] = {
            category: catName,
            amount: 0,
            fill: baseColor,
            key,
          };
        }
        categoryMap[catName].amount += Number(curr.amount);
        totalExpense += Number(curr.amount);
      });
    }

    return Object.values(categoryMap)
      .map((item) => ({
        ...item,
        percentage:
          totalExpense > 0
            ? Number(((item.amount / totalExpense) * 100).toFixed(1))
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, timeRange]);

  const chartConfig = React.useMemo(() => {
    const config: ChartConfig = { ...BASE_CHART_CONFIG };

    computedChartData.forEach((item) => {
      if (!config[item.key]) {
        config[item.key] = {
          label: item.category,
          colors: {
            light: [item.fill],
            dark: [item.fill],
          },
        };
      }
    });
    return config;
  }, [computedChartData]);
  const totalExpense = React.useMemo(() => {
    return computedChartData.reduce((acc, curr) => acc + curr.amount, 0);
  }, [computedChartData]);

  return (
    <Card className="@container/card h-full rounded-none border-none bg-transparent before:rounded-none">
      <CardHeader>
        <CardTitle>Expense by Category</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            {timeRange === "30d"
              ? "Expenses for the last 30 days"
              : "Expenses for the last 7 days"}
          </span>
          <span className="@[540px]/card:hidden">
            {timeRange === "30d" ? "Last 30 days" : "Last 7 days"}
          </span>
        </CardDescription>
        <CardAction>
          <Select
            value={timeRange}
            onValueChange={(value) => setTimeRange(value || "")}
          >
            <SelectTrigger
              className="flex w-fit **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a value"
            >
              <SelectValue className="text-sm" placeholder="Last 3 months">
                {timeRange === "30d" ? "Last 30 days" : "Last 7 days"}
              </SelectValue>
            </SelectTrigger>
            <SelectPopup alignItemWithTrigger={false}>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
            </SelectPopup>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col">
        <div className="flex h-full">
          {computedChartData.length > 0 ? (
            <EvilPieChart
              config={chartConfig}
              data={computedChartData}
              dataKey="percentage"
              nameKey="key"
              className="mx-auto aspect-square h-full max-h-[300px] w-full"
            >
              <Legend isClickable />
              <Tooltip variant="frosted-glass" />
              <Pie isClickable innerRadius={60} />
            </EvilPieChart>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-center text-muted-foreground">
              Tidak ada pengeluaran pada periode ini
            </div>
          )}

          {/* {computedChartData.length > 0 && (
            <div className="mt-auto grid grid-cols-1 gap-2 px-4 pb-4 sm:grid-cols-2">
              {computedChartData.map((item) => {
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-lg border border-transparent p-2 text-sm transition-colors hover:bg-muted/50"
                  >
                    <div className="mr-1 flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-2xl shadow-sm"
                        style={{ backgroundColor: item.fill }}
                      />
                      <span className="font-medium text-foreground">
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-medium text-foreground">
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )} */}
        </div>
      </CardContent>
    </Card>
  );
}
