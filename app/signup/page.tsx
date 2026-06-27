import { SignupForm } from "@/components/auth/signup/signup-form";
import { ModeSwitcher } from "@/components/theme-switcher";

export default function Page() {
  return (
    <div className="relative flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="absolute top-4 right-4 md:top-8 md:right-8">
        <ModeSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <SignupForm />
      </div>
    </div>
  );
}
