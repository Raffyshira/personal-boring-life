import { LoginView } from "@/components/dashboard/views/login-view";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk - Orbit",
  description: "Masuk ke akun Anda",
};

export default function Page() {
  return (
    <>
      <LoginView />
    </>
  );
}
