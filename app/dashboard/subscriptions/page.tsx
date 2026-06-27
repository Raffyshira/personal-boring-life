import { getDashboardData } from "@/app/dashboard/data";
import { SubscriptionsView } from "@/components/dashboard/views/subscriptions-view";

export default async function SubscriptionsPage() {
  const { user, accounts, categories, subscriptions } =
    await getDashboardData();

  if (!user) return null;

  return (
    <div>
      <SubscriptionsView
        subscriptions={subscriptions}
        accounts={accounts}
        categories={categories}
      />
    </div>
  );
}
