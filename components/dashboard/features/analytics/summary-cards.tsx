"use client";

import { useState } from "react";
import { formatRupiah } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerCreateHandle,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AccountDialog } from "../account/account-dialog";
import { HandCoins, Pencil, TrendingDown, TrendingUp } from "lucide-react";
import { DashboardCard } from "../../shared/dashboard-card";
import { cn } from "@/lib/utils";

type SummaryCardsProps = {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  accounts: {
    id: string;
    name: string;
    type: string;
    balance: number;
  }[];
  transactions?: any[];
  jobs?: any[];
};

export function SummaryCards({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  accounts,
  transactions = [],
  jobs = [],
}: SummaryCardsProps) {
  const isDesktop = useMediaQuery("md");
  const [open, setOpen] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("all");

  // Calculate actual current month and last month expenses
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const currentMonthExpense = transactions
    .filter((t) => {
      if (t.type !== "expense") return false;
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const lastMonthExpense = transactions
    .filter((t) => {
      if (t.type !== "expense") return false;
      const d = new Date(t.date);
      return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
    })
    .reduce((sum, t) => sum + Number(t.amount), 0);

  let expenseDelta = 0;
  if (lastMonthExpense > 0) {
    expenseDelta =
      ((currentMonthExpense - lastMonthExpense) / lastMonthExpense) * 100;
  } else if (currentMonthExpense > 0) {
    expenseDelta = 100;
  }

  const isExpenseUp = expenseDelta > 0;
  const isExpenseDown = expenseDelta < 0;

  // Job Tracker Calculations
  const upcomingInterviews = jobs.filter((job) => {
    if (job.status !== "Interviewing" || !job.interview_date) return false;
    const interviewDate = new Date(job.interview_date);
    interviewDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return interviewDate >= today;
  }).length;

  const activeApplications = jobs.filter((job) =>
    ["Applied", "Interviewing", "Offered"].includes(job.status)
  ).length;

  const selectItems = [
    {
      label: "Total Saldo",
      value: "all",
      balance: totalBalance + monthlyIncome - monthlyExpense,
    },
    ...accounts.map((a) => ({
      label: a.name,
      value: a.id,
      balance: a.balance,
    })),
  ];

  const selectedAccount =
    selectItems.find((i) => i.value === selectedAccountId) || selectItems[0];

  const accountsList = (
    <div className="flex flex-col gap-2 pt-4">
      {accounts.map((acc) => (
        <div
          key={acc.id}
          className="group flex items-center justify-between text-sm"
        >
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{acc.name}</span>
            <AccountDialog
              accounts={accounts}
              accountToEdit={acc}
              trigger={
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Pencil className="h-3 w-3" />
                  <span className="sr-only">Edit account</span>
                </Button>
              }
            />
          </div>
          <span className="font-medium tabular-nums">
            {formatRupiah(acc.balance)}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <>
      {/* Total Balance Card */}
      <DashboardCard className="@container/card border-none before:rounded-none">
        <CardHeader>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <CardDescription>{selectedAccount.label}</CardDescription>
            <Select
              value={selectedAccountId}
              onValueChange={(val: any) => setSelectedAccountId(val || "")}
            >
              <SelectTrigger size="sm" className="w-fit gap-1 px-2 text-sm">
                <SelectValue>{selectedAccount.label}</SelectValue>
              </SelectTrigger>
              <SelectPopup alignItemWithTrigger={false}>
                {selectItems.map((item) => (
                  <SelectItem
                    className="text-sm"
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatRupiah(selectedAccount.balance)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isDesktop ? (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger
                render={<Button variant="outline" className="mt-4 w-full" />}
              >
                View All Accounts
              </DialogTrigger>
              <DialogPopup>
                <DialogHeader>
                  <DialogTitle>Accounts Balance</DialogTitle>
                  <DialogDescription>
                    List of all your accounts and their current balances.
                  </DialogDescription>
                </DialogHeader>
                <DialogPanel>{accountsList}</DialogPanel>
                <DialogFooter>
                  <DialogClose render={<Button variant="ghost" />}>
                    Close
                  </DialogClose>
                </DialogFooter>
              </DialogPopup>
            </Dialog>
          ) : (
            <Drawer open={open} onOpenChange={setOpen}>
              <DrawerTrigger
                render={<Button variant="outline" className="mt-4 w-full" />}
              >
                View All Accounts
              </DrawerTrigger>
              <DrawerPopup>
                <DrawerHeader>
                  <DrawerTitle>Accounts Balance</DrawerTitle>
                  <DrawerDescription>
                    List of all your accounts and their current balances.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerPanel>{accountsList}</DrawerPanel>
                <DrawerFooter>
                  <DrawerClose render={<Button variant="outline" />}>
                    Close
                  </DrawerClose>
                </DrawerFooter>
              </DrawerPopup>
            </Drawer>
          )}
        </CardContent>
      </DashboardCard>

      {/* Expense Card */}
      <DashboardCard className="@container/card border-none before:rounded-none">
        <CardHeader>
          <CardDescription>Pengeluaran Bulanan</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatRupiah(currentMonthExpense)}
          </p>
        </CardContent>
        <CardFooter className="gap-2 border-t pt-4 text-sm">
          <div
            className={cn(
              "flex items-center gap-1 font-medium",
              isExpenseUp
                ? "text-destructive"
                : isExpenseDown
                  ? "text-emerald-500"
                  : "text-muted-foreground"
            )}
          >
            {isExpenseUp ? (
              <TrendingUp className="h-4 w-4" />
            ) : isExpenseDown ? (
              <TrendingDown className="h-4 w-4" />
            ) : null}
            {Math.abs(expenseDelta).toFixed(1)}%
          </div>
          <span className="text-muted-foreground">vs last month</span>
        </CardFooter>
      </DashboardCard>

      <DashboardCard className="@container/card border-none before:rounded-none">
        <CardHeader>
          <CardDescription>Wawancara Mendatang</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {upcomingInterviews}
          </p>
        </CardContent>
      </DashboardCard>

      <DashboardCard className="@container/card border-none before:rounded-none">
        <CardHeader>
          <CardDescription>Lamaran Aktif</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {activeApplications}
          </p>
        </CardContent>
      </DashboardCard>
    </>
  );
}
