import {
  format,
  formatDistanceToNow,
  getYear,
  getMonth,
  getDate,
  setYear,
  setMonth,
  addMonths,
  subMonths,
  startOfMonth,
  eachDayOfInterval,
  endOfMonth,
  getDay,
  isToday,
  isSameDay,
  isSameMonth,
  getDaysInMonth,
  startOfWeek,
} from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale";

export function formatShamsi(dateStr: string, fmt = "yyyy/MM/dd"): string {
  if (!dateStr) return "-";
  return format(new Date(dateStr), fmt, { locale: faIR });
}

export function formatShamsiDateTime(dateStr: string): string {
  if (!dateStr) return "-";
  return format(new Date(dateStr), "yyyy/MM/dd - HH:mm", { locale: faIR });
}

export function formatRelative(dateStr: string): string {
  if (!dateStr) return "-";
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true, locale: faIR });
}

export function formatPrice(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("fa-IR").format(num) + " ریال";
}

// Gregorian date string (yyyy-MM-dd) → display as Shamsi
export function gregorianToShamsiDisplay(dateStr: string): string {
  if (!dateStr) return "";
  return format(new Date(dateStr), "yyyy/MM/dd", { locale: faIR });
}

// Jalali calendar helpers — all work with JS Date objects internally
// date-fns-jalali wraps standard Date objects so getYear/getMonth/etc return Jalali values

export function getShamsiYear(date: Date): number {
  return getYear(date);
}

export function getShamsiMonth(date: Date): number {
  return getMonth(date);
}

export function getShamsiDate(date: Date): number {
  return getDate(date);
}

export function setShamsiYear(date: Date, year: number): Date {
  return setYear(date, year);
}

export function setShamsiMonth(date: Date, month: number): Date {
  return setMonth(date, month);
}

export function addShamsiMonths(date: Date, amount: number): Date {
  return addMonths(date, amount);
}

export function subShamsiMonths(date: Date, amount: number): Date {
  return subMonths(date, amount);
}

export function startOfShamsiMonth(date: Date): Date {
  return startOfMonth(date);
}

export function endOfShamsiMonth(date: Date): Date {
  return endOfMonth(date);
}

export function getDaysInShamsiMonth(date: Date): number {
  return getDaysInMonth(date);
}

export function eachDayOfShamsiInterval(start: Date, end: Date): Date[] {
  return eachDayOfInterval({ start, end });
}

export function getShamsiDayOfWeek(date: Date): number {
  return getDay(date);
}

export function startOfShamsiWeek(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 6 });
}

export function isTodayShamsi(date: Date): boolean {
  return isToday(date);
}

export function isSameDayShamsi(a: Date, b: Date): boolean {
  return isSameDay(a, b);
}

export function isSameMonthShamsi(a: Date, b: Date): boolean {
  return isSameMonth(a, b);
}

// Convert a JS Date to Gregorian yyyy-MM-dd string for API
export function toGregorianString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const SHAMSI_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const SHAMSI_WEEKDAYS_SHORT = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
