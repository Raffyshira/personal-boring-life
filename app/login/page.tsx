import { LoginForm } from "@/components/auth/login/login-form";
import { ModeSwitcher } from "@/components/theme-switcher";

export default function Page() {
  return (
    <div className="relative flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="absolute right-4 top-4 md:right-8 md:top-8">
        <ModeSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  );
}
