/**
 * Hijri/Gregorian Calendar Conversion Utilities
 * Based on standard Islamic calendar algorithms
 */

export interface HijriDate {
  year: number;
  month: number;
  day: number;
}

export interface GregorianDate {
  year: number;
  month: number;
  day: number;
}

const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];

const GREGORIAN_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

/**
 * Convert Gregorian date to Hijri date
 * Using the Kuwaiti algorithm
 */
export function gregorianToHijri(date: Date | string): HijriDate {
  if (typeof date === "string") {
    date = new Date(date);
  }

  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  let N = day + Math.floor(30.6001 * (month + 1)) - Math.floor(30.6001 * 1) + 365 * year + Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400) - 621557;

  const Q = Math.floor(N / 10631);
  N = N % 10631;

  const R = Math.floor(N / 325);
  N = N % 325;

  const S = Math.floor(N / 30);
  N = N % 30;

  const T = Math.floor(N / 11);
  N = N % 11;

  const hijriYear = 30 * Q + 325 * R + 30 * S + T + 1;
  const hijriMonth = Math.floor((11 * N + 3) / 325) + 1;
  const hijriDay = N - Math.floor((325 * hijriMonth - 320) / 11) + 1;

  return {
    year: hijriYear,
    month: hijriMonth,
    day: hijriDay,
  };
}

/**
 * Convert Hijri date to Gregorian date
 */
export function hijriToGregorian(hijriDate: HijriDate | string): GregorianDate {
  let h: HijriDate;

  if (typeof hijriDate === "string") {
    const parts = hijriDate.split("/");
    h = {
      year: parseInt(parts[0]),
      month: parseInt(parts[1]),
      day: parseInt(parts[2]),
    };
  } else {
    h = hijriDate;
  }

  const N = h.day + 30 * (h.month - 1) + (h.year - 1) * 354 + Math.floor((3 + 11 * h.year) / 30) - 1;

  const Q = Math.floor(N / 36525);
  const R = N % 36525;

  const S = Math.floor(R / 365.2422);

  const year = 400 * Q + 100 * S + Math.floor(R % 36524.25 / 365.2422) + 1;

  const dayOfYear = N - Math.floor(365.2422 * (year - 1)) + 1;

  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  let month = 1;
  let day = dayOfYear;

  for (let i = 0; i < 12; i++) {
    if (day <= daysInMonth[i]) {
      month = i + 1;
      break;
    }
    day -= daysInMonth[i];
  }

  return {
    year,
    month,
    day,
  };
}

/**
 * Format Hijri date as string (YYYY/MM/DD)
 */
export function formatHijriDate(hijriDate: HijriDate): string {
  return `${hijriDate.year}/${String(hijriDate.month).padStart(2, "0")}/${String(hijriDate.day).padStart(2, "0")}`;
}

/**
 * Format Gregorian date as string (YYYY/MM/DD)
 */
export function formatGregorianDate(gregorianDate: GregorianDate): string {
  return `${gregorianDate.year}/${String(gregorianDate.month).padStart(2, "0")}/${String(gregorianDate.day).padStart(2, "0")}`;
}

/**
 * Format Hijri date as readable Arabic string
 */
export function formatHijriDateArabic(hijriDate: HijriDate): string {
  const monthName = HIJRI_MONTHS[hijriDate.month - 1] || "";
  return `${hijriDate.day} ${monthName} ${hijriDate.year}ه`;
}

/**
 * Format Gregorian date as readable Arabic string
 */
export function formatGregorianDateArabic(gregorianDate: GregorianDate): string {
  const monthName = GREGORIAN_MONTHS[gregorianDate.month - 1] || "";
  return `${gregorianDate.day} ${monthName} ${gregorianDate.year}`;
}

/**
 * Get Hijri month name
 */
export function getHijriMonthName(month: number): string {
  return HIJRI_MONTHS[month - 1] || "";
}

/**
 * Get Gregorian month name in Arabic
 */
export function getGregorianMonthName(month: number): string {
  return GREGORIAN_MONTHS[month - 1] || "";
}

/**
 * Parse date string (YYYY-MM-DD) to Date object
 */
export function parseDate(dateString: string): Date {
  return new Date(dateString);
}

/**
 * Get today's date in both calendars
 */
export function getTodayInBothCalendars() {
  const today = new Date();
  const gregorian: GregorianDate = {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  };
  const hijri = gregorianToHijri(today);

  return { gregorian, hijri };
}

/**
 * Check if a date is valid
 */
export function isValidDate(date: Date | string): boolean {
  const d = typeof date === "string" ? new Date(date) : date;
  return d instanceof Date && !isNaN(d.getTime());
}

/**
 * Calculate days between two dates
 */
export function daysBetween(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
}

/**
 * Check if certificate is expired
 */
export function isCertificateExpired(expiryDate: Date | string): boolean {
  const expiry = typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate;
  return expiry < new Date();
}

/**
 * Check if certificate is expiring soon (within 30 days)
 */
export function isCertificateExpiringSoon(expiryDate: Date | string): boolean {
  const expiry = typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate;
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  return expiry <= thirtyDaysFromNow && expiry > today;
}
