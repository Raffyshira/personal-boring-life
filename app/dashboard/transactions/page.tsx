import { Metadata } from "next";
import TransactionsPage from "@/components/dashboard/views/transactions-view";

export const metadata: Metadata = {
  title: "Transactions",
  description: "Kelola dan lihat semua transaksi Anda.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;

  return (
    <div className="p-4 md:p-6">
      <TransactionsPage searchParams={resolvedParams} />
    </div>
  );
}
