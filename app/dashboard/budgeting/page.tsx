import { getDashboardData } from "@/app/dashboard/data";
import BudgetingView from "@/components/dashboard/views/budgeting-view";
import { Frame, FramePanel } from "@/components/ui/frame";

export default async function BudgetingPage() {
  const { user, categories, transactions, budgets, monthlyPlans, pillars } =
    await getDashboardData();

  if (!user) return null;

  return (
    <div className="p-4 md:p-6">
      <Frame>
        <div className="flex flex-1 flex-col gap-4">
          <FramePanel>
            <BudgetingView
              categories={categories}
              transactions={transactions}
              budgets={budgets}
              monthlyPlans={monthlyPlans}
              pillars={pillars}
            />
          </FramePanel>
        </div>
      </Frame>
    </div>
  );
}
