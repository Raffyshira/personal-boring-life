"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { IconLoader2 } from "@tabler/icons-react";
import { requestAccountDeletion } from "@/app/actions/profile";
import { ResponsiveDialog, ResponsiveDialogClose } from "@/components/dashboard/shared/responsive-dialog";
import { toastManager } from "@/components/ui/toast";
import { createClient } from "@/utils/supabase/client";

export function ProfileDangerZone() {
  const router = useRouter();
  const supabase = createClient();
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "HAPUS") return;
    setIsDeleting(true);
    try {
      const res = await requestAccountDeletion();
      if (res.error) throw new Error(res.error);
      
      toastManager.add({
        type: "success",
        title: "Permintaan penghapusan berhasil.",
        description: "Akun Anda masuk dalam masa tenggang 30 hari.",
      });
      await supabase.auth.signOut();
      router.push("/recovery");
    } catch (err: any) {
      toastManager.add({
        type: "destructive",
        title: "Gagal menghapus akun",
        description: err.message,
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-destructive">Zona Bahaya</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-medium">Hapus Akun</p>
            <p className="text-sm text-muted-foreground">
              Menghapus akun Anda dan semua data yang terkait secara permanen. Tindakan ini tidak dapat dibatalkan setelah masa tenggang 30 hari.
            </p>
          </div>
          
          <ResponsiveDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            trigger={
              <Button variant="destructive">
                Hapus Akun
              </Button>
            }
            title="Hapus Akun Permanen"
            description="Anda yakin ingin menghapus akun? Akun Anda akan dinonaktifkan dan dihapus permanen dalam 30 hari."
            footer={
              <>
                <ResponsiveDialogClose
                  render={
                    <Button variant="outline" disabled={isDeleting}>
                      Batal
                    </Button>
                  }
                />
                <Button 
                  variant="destructive" 
                  disabled={deleteConfirmText !== "HAPUS" || isDeleting}
                  onClick={handleDeleteAccount}
                >
                  {isDeleting ? <IconLoader2 className="mr-2 size-4 animate-spin" /> : null}
                  Ya, Hapus Akun Saya
                </Button>
              </>
            }
          >
            <div className="space-y-4 pt-4">
              <p className="text-sm">
                Untuk melanjutkan, silakan ketik <strong className="font-bold">HAPUS</strong> di bawah ini.
              </p>
              <Input 
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Ketik HAPUS"
              />
            </div>
          </ResponsiveDialog>
        </div>
      </CardContent>
    </Card>
  );
}
