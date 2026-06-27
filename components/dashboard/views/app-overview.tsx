"use client";

import { cn } from "@/lib/utils";
import {
  SummaryCards,
  ChartAreaInteractive,
  MonthlyBarChart,
} from "@/components/dashboard/features/analytics";
import { RecentTransactions } from "@/components/dashboard/features/transactions";
import { UpcomingBillsWidget } from "@/components/dashboard/features/subscriptions/upcoming-bills-widget";
import { GlobalActionButtons } from "@/components/dashboard/shared/actions-button";
import { useAuth } from "@/providers/auth-providers";

import { format } from "date-fns";
import { enUS } from "date-fns/locale";

type AppDashboardProps = {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  accounts: {
    id: string;
    name: string;
    type: string;
    balance: number;
  }[];
  transactions: any[];
  categories: any[];
  subscriptions: any[];
  jobs: any[];
};

export function AppDashboard({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  accounts,
  transactions,
  categories,
  subscriptions,
  jobs,
}: AppDashboardProps) {
  const { user } = useAuth();
  const hariIni = new Date();
  const userName =
    user?.user_metadata?.name || user?.email?.split("@")[0] || "User";

  const formatIndonesia = format(hariIni, "EEEE, MMMM yyyy", {
    locale: enUS,
  });

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex w-full flex-row items-center justify-between">
        <div className="flex flex-col gap-1">
          <p className="mb-5 text-sm font-medium text-foreground">
            {formatIndonesia}
          </p>
          <h1 className="text-3xl leading-tight font-semibold">
            Hello, {userName}
          </h1>
          <p className="text-4xl text-muted-foreground">
            Ready to Achieve Great Things ?
          </p>
        </div>
        {/* <GlobalActionButtons accounts={accounts} categories={categories} /> */}
      </div>
      <div
        className={cn(
          "grid grid-cols-1 gap-px bg-border p-px lg:grid-cols-4",
          "*:min-h-48 *:w-full *:bg-background/90"
        )}
      >
        <SummaryCards
          totalBalance={totalBalance}
          monthlyIncome={monthlyIncome}
          monthlyExpense={monthlyExpense}
          accounts={accounts}
          transactions={transactions}
          jobs={jobs}
        />

        <div className="col-span-1 flex min-h-114! flex-col justify-center lg:col-span-1">
          <ChartAreaInteractive transactions={transactions} />
        </div>
        <div className="col-span-1 flex min-h-114! flex-col justify-center lg:col-span-1">
          <MonthlyBarChart transactions={transactions} />
        </div>
        <div className="col-span-1 min-h-92! lg:col-span-2">
          <RecentTransactions
            transactions={transactions}
            accounts={accounts}
            categories={categories}
          />
        </div>
        <div className="col-span-1 min-h-92! lg:col-span-2"></div>
        <div className="col-span-1 min-h-92! lg:col-span-1">
          <UpcomingBillsWidget subscriptions={subscriptions} />
        </div>
        <div className="col-span-1 min-h-92! lg:col-span-1"></div>
      </div>
    </div>
  );
}
