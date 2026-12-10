export type ScheduleOverride = "auto" | "open" | "closed";

export interface ScheduleConfigInput {
  closeDay?: number;
  closeTime?: string;
  reopenDay?: number;
  reopenTime?: string;
  scheduleOverride?: ScheduleOverride;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function toIstShiftedDate(date = new Date()): Date {
  return new Date(date.getTime() + IST_OFFSET_MS);
}

function fromIstShiftedDate(istDate: Date): Date {
  return new Date(istDate.getTime() - IST_OFFSET_MS);
}

function formatIstYmd(istDate: Date): string {
  const y = istDate.getUTCFullYear();
  const m = String(istDate.getUTCMonth() + 1).padStart(2, "0");
  const d = String(istDate.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatIstReadable(istDate: Date): string {
  return istDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function parseHHMM(timeStr?: string, fallback = "19:00"): { hour: number; minute: number } {
  const clean = (timeStr || fallback).trim();
  const [hStr, mStr] = clean.split(":");
  const hour = Number.isFinite(Number(hStr)) ? Math.min(23, Math.max(0, Number(hStr))) : 19;
  const minute = Number.isFinite(Number(mStr)) ? Math.min(59, Math.max(0, Number(mStr))) : 0;
  return { hour, minute };
}

export function format12Hour(time24?: string, fallback = "07:00 PM"): string {
  if (!time24) return fallback;
  const { hour, minute } = parseHHMM(time24, "19:00");
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(h12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}

export function getCycleInfo(cfg?: ScheduleConfigInput, now = new Date()) {
  const closeDay = typeof cfg?.closeDay === "number" ? cfg.closeDay : 6; // Saturday
  const reopenDay = typeof cfg?.reopenDay === "number" ? cfg.reopenDay : 0; // Sunday
  const closeHM = parseHHMM(cfg?.closeTime, "19:00");
  const reopenHM = parseHHMM(cfg?.reopenTime, "14:00");
  const override: ScheduleOverride = cfg?.scheduleOverride || "auto";

  const istNow = toIstShiftedDate(now);
  const currentDay = istNow.getUTCDay();

  // Most recent reopen occurrence in IST
  const daysSinceReopen = (currentDay - reopenDay + 7) % 7;
  const lastReopenIst = new Date(
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate() - daysSinceReopen,
      reopenHM.hour,
      reopenHM.minute,
      0,
      0
    )
  );
  if (lastReopenIst.getTime() > istNow.getTime()) {
    lastReopenIst.setUTCDate(lastReopenIst.getUTCDate() - 7);
  }

  // Close occurrence for this cycle (after lastReopenIst)
  const daysFromReopenToClose = (closeDay - reopenDay + 7) % 7 || 7;
  const cycleCloseIst = new Date(lastReopenIst.getTime());
  cycleCloseIst.setUTCDate(cycleCloseIst.getUTCDate() + daysFromReopenToClose);
  cycleCloseIst.setUTCHours(closeHM.hour, closeHM.minute, 0, 0);

  // Next reopen occurrence (after lastReopenIst)
  const nextReopenIst = new Date(lastReopenIst.getTime());
  nextReopenIst.setUTCDate(nextReopenIst.getUTCDate() + 7);

  const inAutoWindow = istNow.getTime() < cycleCloseIst.getTime();
  const isOpen =
    override === "open" ? true : override === "closed" ? false : inAutoWindow;

  const startYmd = formatIstYmd(lastReopenIst);
  const endIst = new Date(cycleCloseIst.getTime());
  const endYmd = formatIstYmd(endIst);

  const weekKey = `${startYmd}_to_${endYmd}`;
  const weekLabel = `${formatIstReadable(lastReopenIst)} – ${formatIstReadable(endIst)}`;

  return {
    isOpen,
    override,
    weekKey,
    weekLabel,
    closeAtIso: fromIstShiftedDate(cycleCloseIst).toISOString(),
    reopenAtIso: fromIstShiftedDate(nextReopenIst).toISOString(),
  };
}