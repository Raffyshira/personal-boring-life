import { getDashboardData } from "@/app/dashboard/data";
import { SubscriptionsView } from "@/components/dashboard/views/subscriptions-view";

export default async function SubscriptionsPage() {
  const { user, accounts, categories, subscriptions } =
    await getDashboardData();

  if (!user) return null;

  return (
    <div className="p-4 md:p-6">
      <SubscriptionsView
        subscriptions={subscriptions}
        accounts={accounts}
        categories={categories}
      />
    </div>
  );
}
