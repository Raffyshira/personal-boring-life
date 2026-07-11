import { format, Locale } from "date-fns";
import { id } from "date-fns/locale";

/**
 * Format tanggal/waktu dengan berbagai opsi
 * @param date - Tanggal yang akan diformat (Date, string, atau number)
 * @param formatStr - String format date-fns (default: "EEEE, MMMM d yyyy")
 * @param locale - Locale yang digunakan (default: id)
 * @returns string hasil format, atau '-' jika date tidak valid
 */
export function formatDateTime(
  date?: Date | string | number | null,
  formatStr: string = "EEEE, MMMM d yyyy",
  locale: Locale = id
): string {
  if (!date) return "-";

  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return "-";

  return format(dateObj, formatStr, { locale });
}

// Alternatif dengan preset format
export const FORMAT_PRESETS = {
  FULL: "EEEE, MMMM d yyyy 'pukul' HH:mm",
  DATE: "EEEE, MMMM d yyyy",
  TIME: "HH:mm",
  SHORT_DATE: "dd/MM/yyyy",
  SHORT_MONTH: "MMMM yyyy",
} as const;

// Fungsi dengan preset
export function formatDatePreset(
  date?: Date | string | number | null,
  preset: keyof typeof FORMAT_PRESETS = "FULL"
): string {
  return formatDateTime(date, FORMAT_PRESETS[preset]);
}
