import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatRupiah(angka: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);
}

export function formatSalaryRange(salary: string | null | undefined): string {
  if (!salary) return "-";

  const formatIDR = (value: string) => {
    const num = Number(value.trim());
    if (isNaN(num) || value.trim() === "") return value.trim();
    return formatRupiah(num);
  };

  if (salary.includes("-")) {
    const parts = salary.split("-");
    return `${formatIDR(parts[0])} - ${formatIDR(parts[1])}`;
  }
  return formatIDR(salary);
}

// 1. Ekspor tipe variant agar bisa dipakai sebagai referensi di komponen lain
export type BadgeVariant =
  | "success"
  | "warning"
  | "info"
  | "secondary"
  | "danger";

// 2. Buat kamus (dictionary) yang berisi semua mapping keyword
const VARIANT_MAP: Record<string, BadgeVariant> = {
  // Work Types
  remote: "success",
  hybrid: "warning",
  "on-site": "info",

  // Statuses (Contoh tambahan)
  active: "success",
  pending: "warning",
  inactive: "secondary",
  rejected: "danger",
  approved: "success",

  // Roles (Contoh tambahan)
  admin: "info",
  user: "secondary",
};

/**
 * Mendapatkan varian badge secara dinamis berdasarkan keyword apapun.
 */
export const getBadgeVariant = (value: string | undefined): BadgeVariant => {
  if (!value) return "secondary"; // Default jika undefined/kosong

  // Cari di dalam kamus, jika tidak ketemu kembalikan "secondary"
  return VARIANT_MAP[value.toLowerCase()] || "secondary";
};
