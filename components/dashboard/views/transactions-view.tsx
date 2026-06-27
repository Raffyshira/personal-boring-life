import { getDashboardData } from "@/app/dashboard/data";
import { TransactionsList } from "@/components/dashboard/features/transactions";
import { GlobalActionButtons } from "@/components/dashboard/shared/actions-button";
import { Frame, FramePanel } from "@/components/ui/frame";

export default async function TransactionsPage() {
  const { user, accounts, categories, transactions } = await getDashboardData();

  if (!user) return null;

  return (
    <Frame>
      <div className="flex flex-1 flex-col gap-4">
        <FramePanel>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl leading-tight font-semibold">
                Transaksi
              </h1>
              <p className="text-base text-muted-foreground">
                Kelola dan lihat semua transaksi Anda.
              </p>
            </div>
            <GlobalActionButtons
              accounts={accounts}
              categories={categories}
              hideAddAccount
            />
          </div>

          <div className="flex-1 bg-background">
            <TransactionsList
              transactions={transactions}
              accounts={accounts}
              categories={categories}
            />
          </div>
        </FramePanel>
      </div>
    </Frame>
  );
}
