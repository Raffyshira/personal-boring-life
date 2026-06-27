import { Button } from "@/components/ui/button";

interface NotificationsPaginationProps {
  page: number;
  totalCount: number;
  limit: number;
  onPageChange: (page: number) => void;
}

export function NotificationsPagination({
  page,
  totalCount,
  limit,
  onPageChange,
}: NotificationsPaginationProps) {
  const totalPages = Math.ceil(totalCount / limit);

  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Menampilkan {(page - 1) * limit + 1} -{" "}
        {Math.min(page * limit, totalCount)} dari {totalCount}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          Sebelumnya
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
        </Button>
      </div>
    </div>
  );
}
