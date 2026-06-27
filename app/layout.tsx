import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const fontHeading = Geist({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: "600",
});
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

import { getUser } from "@/utils/supabase/server";
import { AuthProvider } from "@/providers/auth-providers";
import { ThemeProvider } from "@/providers/theme-providers";
import { AnchoredToastProvider, ToastProvider } from "@/components/ui/toast";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "text-foreground antialiased",
        "font-sans",
        geist.variable,
        fontHeading.variable,
        geistMono.variable
      )}
    >
      <body className="relative">
        <ThemeProvider>
          <ToastProvider position="top-right">
            <AnchoredToastProvider>
              <AuthProvider initialUser={user}>
                <TooltipProvider>
                  <div className="relative isolate flex min-h-svh flex-col">
                    {children}
                  </div>
                </TooltipProvider>
              </AuthProvider>
            </AnchoredToastProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
