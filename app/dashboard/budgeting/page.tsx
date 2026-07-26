import { getDashboardData } from "@/app/dashboard/data";
import BudgetingView from "@/components/dashboard/views/budgeting-view";
import { Frame, FramePanel } from "@/components/ui/frame";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Budgeting",
  description: "Kelola dan lihat semua transaksi Anda.",
};

export default async function BudgetingPage() {
  const { user, categories, transactions, budgets, monthlyPlans, pillars } =
    await getDashboardData();

  if (!user) return null;

  return (
    <div className="p-4 md:p-6">
      <div>
        <div className="flex flex-1 flex-col gap-4">
          <div>
            <BudgetingView
              categories={categories}
              transactions={transactions}
              budgets={budgets}
              monthlyPlans={monthlyPlans}
              pillars={pillars}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
