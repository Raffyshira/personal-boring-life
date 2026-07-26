import AppShell from "@/components/dashboard/layout/app-shell";
import { OnboardingProvider } from "@/components/providers/onboarding-provider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <OnboardingProvider>
      <AppShell>{children}</AppShell>
    </OnboardingProvider>
  );
}
