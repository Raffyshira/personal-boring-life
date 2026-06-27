import { Button } from "@/components/ui/button";
import { IconCheck } from "@tabler/icons-react";

interface NotificationsHeaderProps {
  onMarkAllAsRead: () => void;
}

export function NotificationsHeader({ onMarkAllAsRead }: NotificationsHeaderProps) {
  return (
    <div className="mb-4 flex w-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex w-full flex-col gap-1">
        <h1 className="text-2xl leading-tight font-semibold">Notifikasi</h1>
        <p className="text-base text-muted-foreground">
          Lihat dan kelola semua riwayat notifikasi Anda.
        </p>
      </div>
      <Button
        onClick={onMarkAllAsRead}
        variant="outline"
        className="shrink-0"
      >
        <IconCheck className="mr-2 size-4" />
        Tandai Semua Dibaca
      </Button>
    </div>
  );
}
