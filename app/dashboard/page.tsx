import { AppDashboard } from "@/components/dashboard/views/app-overview";
import { seedInitialData } from "@/app/actions/transaction";
import { generateBillNotifications } from "@/app/actions/notification";
import { getDashboardData } from "@/app/dashboard/data";

export default async function Page() {
  // Seed data awal jika belum ada
  await seedInitialData();

  // Generate notifikasi tagihan (berjalan di belakang layar / cepat)
  await generateBillNotifications();

  // Mengambil data dashboard tersentralisasi secara paralel
  const { user, accounts, categories, transactions, subscriptions, jobs, tasks, habits } =
    await getDashboardData();

  if (!user) return null;

  // Kalkulasi total
  const totalBalance = accounts.reduce(
    (acc, curr) => acc + Number(curr.initial_balance),
    0
  );

  const monthlyIncome = transactions
    .filter((t: any) => t.type === "income")
    .reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);

  const monthlyExpense = transactions
    .filter((t: any) => t.type === "expense")
    .reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);

  const accountsWithBalance = accounts.map((acc: any) => {
    let balance = Number(acc.initial_balance);

    const incomes = transactions
      .filter((t: any) => t.type === "income" && t.account_id === acc.id)
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const expenses = transactions
      .filter((t: any) => t.type === "expense" && t.account_id === acc.id)
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const transfersOut = transactions
      .filter((t: any) => t.type === "transfer" && t.account_id === acc.id)
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const transfersIn = transactions
      .filter((t: any) => t.type === "transfer" && t.to_account_id === acc.id)
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    balance = balance + incomes - expenses - transfersOut + transfersIn;

    return {
      ...acc,
      balance,
    };
  });

  return (
    <div className="p-4 md:p-6">
      <AppDashboard
        totalBalance={totalBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
        accounts={accountsWithBalance}
        transactions={transactions}
        categories={categories}
        subscriptions={subscriptions}
        jobs={jobs}
        tasks={tasks}
        habits={habits}
      />
    </div>
  );
}
