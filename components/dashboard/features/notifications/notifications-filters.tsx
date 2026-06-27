import { IconSearch } from "@tabler/icons-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export type TimeRangeType = "Semua Waktu" | "Hari Ini" | "7 Hari Terakhir" | "Bulan Ini";

interface NotificationsFiltersProps {
  search: string;
  onSearchChange: (val: string) => void;
  timeRange: TimeRangeType;
  onTimeRangeChange: (val: TimeRangeType) => void;
}

export function NotificationsFilters({
  search,
  onSearchChange,
  timeRange,
  onTimeRangeChange,
}: NotificationsFiltersProps) {
  return (
    <div className="mb-6 flex flex-col items-center gap-4 sm:flex-row">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <IconSearch />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Cari pesan..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </InputGroup>

      <Select
        value={timeRange}
        onValueChange={(val) => onTimeRangeChange(val as TimeRangeType)}
      >
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="Waktu" />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectItem value="Semua Waktu">Semua Waktu</SelectItem>
          <SelectItem value="Hari Ini">Hari Ini</SelectItem>
          <SelectItem value="7 Hari Terakhir">7 Hari Terakhir</SelectItem>
          <SelectItem value="Bulan Ini">Bulan Ini</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
