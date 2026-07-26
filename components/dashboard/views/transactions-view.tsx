import {
  getDashboardData,
  getPaginatedTransactions,
} from "@/app/dashboard/data";
import { GlobalActionButtons } from "@/components/dashboard/shared/actions-button";
import { TransactionsList } from "@/components/dashboard/features/transactions";
import { Frame, FramePanel } from "@/components/ui/frame";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const { user, accounts, categories } = await getDashboardData();

  if (!user) return null;

  const page = searchParams?.page ? parseInt(searchParams.page as string) : 1;
  const pageSize = searchParams?.pageSize
    ? parseInt(searchParams.pageSize as string)
    : 10;
  const search = (searchParams?.search as string) || "";
  const type = (searchParams?.type as string) || "all";
  const dateFrom = searchParams?.dateFrom as string | undefined;
  const dateTo = searchParams?.dateTo as string | undefined;

  let categoriesParam: string[] = [];
  if (searchParams?.categories) {
    categoriesParam = Array.isArray(searchParams.categories)
      ? searchParams.categories
      : (searchParams.categories as string).split(",");
  }

  let accountsParam: string[] = [];
  if (searchParams?.accounts) {
    accountsParam = Array.isArray(searchParams.accounts)
      ? searchParams.accounts
      : (searchParams.accounts as string).split(",");
  }

  const { data: transactions, count: totalCount } =
    await getPaginatedTransactions({
      page,
      pageSize,
      search,
      type,
      dateFrom,
      dateTo,
      categories: categoriesParam,
      accounts: accountsParam,
    });

  return (
    <div className="flex flex-1 flex-col">
      <TransactionsList
        transactions={transactions}
        totalCount={totalCount}
        accounts={accounts}
        categories={categories}
      />
    </div>
  );
}
