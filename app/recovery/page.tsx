"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { IconAlertTriangle, IconLoader2 } from "@tabler/icons-react";
import { cancelAccountDeletion } from "@/app/actions/profile";
import { toastManager } from "@/components/ui/toast";
import { createClient } from "@/utils/supabase/client";

export default function RecoveryPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  const handleCancelDeletion = async () => {
    setLoading(true);
    try {
      const res = await cancelAccountDeletion();
      if (res.error) throw new Error(res.error);
      
      toastManager.add({
        type: "success",
        title: "Akun berhasil dipulihkan!",
        description: "Selamat datang kembali.",
      });
      router.push("/dashboard");
    } catch (err: any) {
      toastManager.add({
        type: "destructive",
        title: "Gagal memulihkan akun",
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <IconAlertTriangle className="size-6 text-destructive" />
          </div>
          <CardTitle className="text-xl">Akun Sedang Dihapus</CardTitle>
          <CardDescription>
            Akun Anda saat ini berada dalam masa tenggang penghapusan (30 hari). 
            Setelah masa tenggang berakhir, semua data Anda akan dihapus secara permanen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-sm text-muted-foreground">
            Apakah Anda ingin membatalkan proses penghapusan dan memulihkan akun Anda?
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button 
            className="w-full" 
            onClick={handleCancelDeletion}
            disabled={loading}
          >
            {loading ? <IconLoader2 className="mr-2 size-4 animate-spin" /> : null}
            Batalkan Penghapusan & Pulihkan Akun
          </Button>
          <Button 
            variant="ghost" 
            className="w-full" 
            onClick={handleLogout}
            disabled={loading}
          >
            Keluar (Logout)
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
