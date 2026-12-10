"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  MapPin,
  Calendar,
  Clock,
  Coffee,
  Trophy,
  HeartPulse,
  Users,
  MessageCircle,
  Lock,
  Unlock,
  Trash2,
  Menu,
  X,
  ArrowRight,
  Image as ImageIcon,
  Gift,
  Upload,
  ZoomIn,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Sun,
  Moon,
  Camera,
} from "lucide-react";

type ScheduleOverrideType = "auto" | "open" | "closed";

interface EventConfigType {
  title: string;
  theme: string;
  runDate: string;
  reportingTime: string;
  location: string;
  perksNote: string;
  tasksNote: string;
  paceOptions: string[];
  registrationMode: "free" | "paid";
  entryFee: number;
  paymentNote: string;
  whatsappLink: string;
  instagramLink: string;
  facebookLink: string;
  closeDay: number;
  closeTime: string;
  reopenDay: number;
  reopenTime: string;
  scheduleOverride: ScheduleOverrideType;
  contactEmail: string;
}

interface CycleInfoType {
  isOpen: boolean;
  override: ScheduleOverrideType;
  weekKey: string;
  weekLabel: string;
}

interface GalleryItemType {
  _id: string;
  imageUrl: string;
  caption: string;
}

interface RegistrationType {
  _id: string;
  name: string;
  phone: string;
  age: string;
  gender?: string;
  email?: string;
  comingFrom: string;
  category: string;
  mode: "free" | "paid";
  weekKey?: string;
  weekLabel?: string;
  present?: boolean;
  createdAt: string;
}

interface WaitlistItemType {
  _id: string;
  name: string;
  phone: string;
  age: string;
  gender?: string;
  email?: string;
  comingFrom: string;
  category: string;
  weekKey?: string;
  weekLabel?: string;
  createdAt: string;
}

interface ConfirmedRunnerPopup {
  name: string;
  age: string;
  gender: string;
  comingFrom: string;
  category: string;
  mode: "free" | "paid";
}

const DEFAULT_PACE_OPTIONS = [
  "All-Rounder (Walk + Jog + Fun Tasks)",
  "Kids & Seniors Friendly Walk / Light Jog",
  "3K / Walk + Light Jog (First Timers)",
  "5K / Beginner Friendly Run",
  "7K+ / Regular Pace Run",
];

const DEFAULT_EVENT: EventConfigType = {
  title: "Runverse Sunday Run",
  theme: "A friendly 5K community run with fun mini tasks and winner gifts",
  runDate: "2026-12-13",
  reportingTime: "06:00 AM",
  location: "To be announced (Kalyani, Haringhata or Barajaguli)",
  perksNote: "Free electrolyte and lemon-mint drinks for every runner after the run",
  tasksNote: "Fun mini tasks and relay games, with gifts for the winners",
  paceOptions: DEFAULT_PACE_OPTIONS,
  registrationMode: "free",
  entryFee: 0,
  paymentNote: "Entry is free for now. If paid passes start later, we will announce it here first.",
  whatsappLink: "https://chat.whatsapp.com/",
  instagramLink: "https://www.instagram.com/",
  facebookLink: "https://www.facebook.com/",
  closeDay: 6,
  closeTime: "19:00",
  reopenDay: 0,
  reopenTime: "14:00",
  scheduleOverride: "auto",
  contactEmail: "kalyanirenvse@gmail.com",
};

const FALLBACK_GALLERY: GalleryItemType[] = [
  {
    _id: "sample-1",
    imageUrl: "/images/logo.jpeg",
    caption: "Kalyani Runverse — Run • Connect • Grow",
  },
];

const WHO_CAN_JOIN = [
  "College students",
  "Working professionals",
  "Families",
  "Kids",
  "Seniors",
];

const DAY_NAMES: Record<number, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

const GALLERY_PREVIEW_LIMIT = 3;

const inputCls = "rv-input w-full px-4 py-3 rounded-xl text-base sm:text-sm";
const labelCls = "rv-muted block text-xs font-semibold mb-1.5";

function format12HrDisplay(time24?: string, fallback = "07:00 PM") {
  if (!time24) return fallback;
  const parts = time24.split(":");
  const h = Number(parts[0]);
  const m = Number(parts[1] || 0);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallback;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

function formatDateTimeIst(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 1080;
        let { width, height } = img;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.78);
        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeEvent(raw: Partial<EventConfigType>): EventConfigType {
  const options =
    Array.isArray(raw.paceOptions) && raw.paceOptions.length > 0
      ? raw.paceOptions.map((o) => String(o).trim()).filter(Boolean)
      : DEFAULT_PACE_OPTIONS;

  return {
    ...DEFAULT_EVENT,
    ...raw,
    paceOptions: options.length > 0 ? options : DEFAULT_PACE_OPTIONS,
    closeDay: typeof raw.closeDay === "number" ? raw.closeDay : 6,
    closeTime: raw.closeTime || "19:00",
    reopenDay: typeof raw.reopenDay === "number" ? raw.reopenDay : 0,
    reopenTime: raw.reopenTime || "14:00",
    scheduleOverride:
      raw.scheduleOverride === "open" || raw.scheduleOverride === "closed"
        ? raw.scheduleOverride
        : "auto",
    contactEmail: raw.contactEmail || "kalyanirenvse@gmail.com",
  };
}

export default function HomePage() {
  const [event, setEvent] = useState<EventConfigType>(DEFAULT_EVENT);
  const [cycle, setCycle] = useState<CycleInfoType>({
    isOpen: true,
    override: "auto",
    weekKey: "current",
    weekLabel: "Current Cycle",
  });
  const [gallery, setGallery] = useState<GalleryItemType[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationType[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistItemType[]>([]);
  const [selectedWeekKey, setSelectedWeekKey] = useState<string>("CURRENT");
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [lightboxItem, setLightboxItem] = useState<GalleryItemType | null>(null);

  const [runnerName, setRunnerName] = useState("");
  const [runnerPhone, setRunnerPhone] = useState("");
  const [runnerAge, setRunnerAge] = useState("");
  const [runnerGender, setRunnerGender] = useState("");
  const [runnerEmail, setRunnerEmail] = useState("");
  const [runnerComingFrom, setRunnerComingFrom] = useState("");
  const [runnerCategory, setRunnerCategory] = useState(
    DEFAULT_PACE_OPTIONS[0]
  );
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState("");
  const [successPopup, setSuccessPopup] = useState<ConfirmedRunnerPopup | null>(
    null
  );

  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [wlName, setWlName] = useState("");
  const [wlPhone, setWlPhone] = useState("");
  const [wlAge, setWlAge] = useState("");
  const [wlGender, setWlGender] = useState("");
  const [wlEmail, setWlEmail] = useState("");
  const [wlComingFrom, setWlComingFrom] = useState("");
  const [wlCategory, setWlCategory] = useState(DEFAULT_PACE_OPTIONS[0]);
  const [wlSubmitting, setWlSubmitting] = useState(false);
  const [wlMessage, setWlMessage] = useState("");
  const [wlError, setWlError] = useState("");

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [adminMsg, setAdminMsg] = useState("");
  const [adminErr, setAdminErr] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);

  const [editEvent, setEditEvent] = useState<EventConfigType>(DEFAULT_EVENT);
  const [paceOptionsText, setPaceOptionsText] = useState(
    DEFAULT_PACE_OPTIONS.join(", ")
  );

  const [selectedImageData, setSelectedImageData] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");

  const adminUnlocked = Boolean(adminToken);

  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("rv-theme");
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      const savedToken = window.localStorage.getItem("rv-admin-token");
      if (savedToken) setAdminToken(savedToken);
    } catch {
      /* ignore */
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      window.localStorage.setItem("rv-theme", next);
    } catch {
      /* ignore */
    }
  }

  function jumpToRegistrationForm() {
    const el = document.getElementById("register");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 350);
  }

  async function fetchState() {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const text = await res.text();
      if (!text) return;

      const data = JSON.parse(text);
      if (!res.ok) return;

      if (data.event) {
        const normalized = normalizeEvent(data.event);
        setEvent(normalized);
        setEditEvent(normalized);
        setPaceOptionsText(normalized.paceOptions.join(", "));
        setRunnerCategory((prev) =>
          normalized.paceOptions.includes(prev) ? prev : normalized.paceOptions[0]
        );
        setWlCategory((prev) =>
          normalized.paceOptions.includes(prev) ? prev : normalized.paceOptions[0]
        );
      }
      if (data.cycle) {
        setCycle({
          isOpen: Boolean(data.cycle.isOpen),
          override: data.cycle.override || "auto",
          weekKey: data.cycle.weekKey || "current",
          weekLabel: data.cycle.weekLabel || "Current Cycle",
        });
      }
      if (Array.isArray(data.gallery)) {
        setGallery(data.gallery);
      }
      if (Array.isArray(data.registrations)) {
        setRegistrations(data.registrations);
      }
      if (Array.isArray(data.waitlist)) {
        setWaitlist(data.waitlist);
      }
    } catch (err) {
      console.error("Failed to fetch state:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchState();
  }, []);

  const weekOptions = useMemo(() => {
    const map = new Map<string, string>();
    if (cycle.weekKey) {
      map.set(cycle.weekKey, `${cycle.weekLabel} (Current)`);
    }
    for (const r of registrations) {
      if (r.weekKey && !map.has(r.weekKey)) {
        map.set(r.weekKey, r.weekLabel || r.weekKey);
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [cycle.weekKey, cycle.weekLabel, registrations]);

  const effectiveWeekKey =
    selectedWeekKey === "CURRENT" ? cycle.weekKey : selectedWeekKey;

  const visibleRegistrations = useMemo(() => {
    if (!effectiveWeekKey || effectiveWeekKey === "ALL") return registrations;
    return registrations.filter((r) => r.weekKey === effectiveWeekKey);
  }, [registrations, effectiveWeekKey]);

  const summaryStats = useMemo(() => {
    let male = 0;
    let female = 0;
    let presentCount = 0;
    const paceMap = new Map<string, number>();

    for (const r of visibleRegistrations) {
      const g = (r.gender || "").toLowerCase();
      if (g === "male") male += 1;
      else if (g === "female") female += 1;
      if (r.present) presentCount += 1;
      const p = r.category || "Unspecified";
      paceMap.set(p, (paceMap.get(p) || 0) + 1);
    }

    return {
      total: visibleRegistrations.length,
      male,
      female,
      presentCount,
      paceCounts: Array.from(paceMap.entries()),
    };
  }, [visibleRegistrations]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError("");
    setRegSubmitting(true);

    const submittedName = runnerName.trim();
    const submittedAge = runnerAge.trim();
    const submittedGender = runnerGender.trim();
    const submittedComingFrom = runnerComingFrom.trim();
    const submittedCategory = runnerCategory;

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: submittedName,
          phone: runnerPhone.trim(),
          age: submittedAge,
          gender: submittedGender,
          email: runnerEmail.trim(),
          comingFrom: submittedComingFrom,
          category: submittedCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Something went wrong");
        await fetchState();
      } else {
        setRunnerName("");
        setRunnerPhone("");
        setRunnerAge("");
        setRunnerGender("");
        setRunnerEmail("");
        setRunnerComingFrom("");
        setSuccessPopup({
          name: submittedName,
          age: submittedAge,
          gender: submittedGender,
          comingFrom: submittedComingFrom,
          category: submittedCategory,
          mode: data.registration?.mode === "paid" ? "paid" : "free",
        });
        await fetchState();
      }
    } catch {
      setRegError("Network error. Please try again.");
    } finally {
      setRegSubmitting(false);
    }
  }

  async function handleWaitlistSubmit(e: React.FormEvent) {
    e.preventDefault();
    setWlError("");
    setWlMessage("");
    setWlSubmitting(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          waitlist: true,
          name: wlName.trim(),
          phone: wlPhone.trim(),
          age: wlAge.trim(),
          gender: wlGender.trim(),
          email: wlEmail.trim(),
          comingFrom: wlComingFrom.trim(),
          category: wlCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWlError(data.error || "Could not submit request.");
      } else {
        setWlName("");
        setWlPhone("");
        setWlAge("");
        setWlGender("");
        setWlEmail("");
        setWlComingFrom("");
        setShowWaitlistForm(false);
        setWlMessage(
          `Your request has been logged for review. For urgent queries, email ${
            event.contactEmail || "kalyanirenvse@gmail.com"
          }.`
        );
        await fetchState();
      }
    } catch {
      setWlError("Network error. Please try again.");
    } finally {
      setWlSubmitting(false);
    }
  }

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAdminErr("");
    setAdminMsg("");
    setAdminBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          pin: adminPinInput,
          password: adminPasswordInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminErr(data.error || "Invalid PIN or Password.");
      } else {
        setAdminToken(data.token);
        try {
          window.localStorage.setItem("rv-admin-token", data.token);
        } catch {
          /* ignore */
        }
        setAdminPinInput("");
        setAdminPasswordInput("");
        setAdminMsg(data.message || "Admin unlocked!");
      }
    } catch {
      setAdminErr("Server connection failed.");
    } finally {
      setAdminBusy(false);
    }
  }

  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg("");
    setAdminErr("");
    setAdminBusy(true);

    const parsedOptions = paceOptionsText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payloadEvent: EventConfigType = {
      ...editEvent,
      paceOptions:
        parsedOptions.length > 0 ? parsedOptions : DEFAULT_PACE_OPTIONS,
    };

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "updateEvent",
          eventData: payloadEvent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminErr(data.error || "Update failed");
      } else {
        const normalized = normalizeEvent(data.event || payloadEvent);
        setEvent(normalized);
        setEditEvent(normalized);
        setPaceOptionsText(normalized.paceOptions.join(", "));
        setRunnerCategory((prev) =>
          normalized.paceOptions.includes(prev) ? prev : normalized.paceOptions[0]
        );
        setWlCategory((prev) =>
          normalized.paceOptions.includes(prev) ? prev : normalized.paceOptions[0]
        );
        setAdminMsg(data.message || "Sunday Run settings saved!");
        await fetchState();
      }
    } catch {
      setAdminErr("Failed to save event details.");
    } finally {
      setAdminBusy(false);
    }
  }

  async function handleToggleAttendance(id: string) {
    setAdminMsg("");
    setAdminErr("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "toggleAttendance",
          id,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRegistrations((prev) =>
          prev.map((r) => (r._id === id ? { ...r, present: data.present } : r))
        );
      } else {
        setAdminErr(data.error || "Attendance update failed.");
      }
    } catch {
      setAdminErr("Attendance update failed.");
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setAdminErr("");
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressImageFile(file);
      setSelectedImageData(compressed);
      setSelectedFileName(file.name);
    } catch {
      setAdminErr("Could not read that photo. Please try another JPG or PNG file.");
    }
  }

  async function handleUploadGallery(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg("");
    setAdminErr("");

    if (!selectedImageData) {
      setAdminErr("Please select a photo first.");
      return;
    }

    setAdminBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "uploadGallery",
          imageData: selectedImageData,
          caption: newPhotoCaption || "Kalyani Runverse Sunday Moment",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminErr(data.error || "Photo upload failed");
      } else {
        setSelectedImageData("");
        setSelectedFileName("");
        setNewPhotoCaption("");
        setAdminMsg(data.message || "Photo uploaded successfully!");
        await fetchState();
      }
    } catch {
      setAdminErr("Error uploading photo.");
    } finally {
      setAdminBusy(false);
    }
  }

  async function handleDeleteGallery(id: string) {
    setAdminMsg("");
    setAdminErr("");
    setAdminBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "deleteGallery",
          id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminErr(data.error || "Delete failed.");
      } else {
        setAdminMsg(data.message || "Photo deleted.");
        await fetchState();
      }
    } catch {
      setAdminErr("Delete failed.");
    } finally {
      setAdminBusy(false);
    }
  }

  async function handleDeleteRegistration(id: string) {
    setAdminMsg("");
    setAdminErr("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "deleteRegistration",
          id,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAdminMsg(data.message || "Registration removed.");
        await fetchState();
      } else {
        setAdminErr(data.error || "Delete failed.");
      }
    } catch {
      setAdminErr("Delete failed.");
    }
  }

  async function handleDeleteWaitlist(id: string) {
    setAdminMsg("");
    setAdminErr("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "deleteWaitlist",
          id,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAdminMsg(data.message || "Waitlist entry removed.");
        await fetchState();
      } else {
        setAdminErr(data.error || "Delete failed.");
      }
    } catch {
      setAdminErr("Delete failed.");
    }
  }

  function handleDownloadExcel() {
    if (visibleRegistrations.length === 0) return;

    const headers = [
      "S.No",
      "Week Cycle",
      "Full Name",
      "WhatsApp Number",
      "Age",
      "Gender",
      "Coming From (Place)",
      "Group / Pace",
      "Email",
      "Attendance",
      "Mode",
      "Registered Date & Time (IST)",
    ];

    const rows = visibleRegistrations.map((r, idx) => [
      String(idx + 1),
      r.weekLabel || r.weekKey || "-",
      r.name || "",
      r.phone || "",
      r.age || "",
      r.gender || "",
      r.comingFrom || "",
      r.category || "",
      r.email || "",
      r.present ? "Present" : "Absent",
      r.mode || "free",
      formatDateTimeIst(r.createdAt),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Kalyani_Runverse_Runners_${effectiveWeekKey || event.runDate || "list"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleDownloadPDF() {
    if (visibleRegistrations.length === 0) return;

    const printWin = window.open("", "_blank", "width=1100,height=750");
    if (!printWin) {
      setAdminErr("Pop-up blocked! Allow pop-ups in your browser and try the PDF again.");
      return;
    }

    const selectedWeekLabel =
      effectiveWeekKey === "ALL"
        ? "All Weeks"
        : weekOptions.find((w) => w.key === effectiveWeekKey)?.label ||
          cycle.weekLabel;

    const tableRows = visibleRegistrations
      .map(
        (r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${escapeHtml(r.name || "")}</strong></td>
          <td>${escapeHtml(r.phone || "")}</td>
          <td>${escapeHtml(r.age || "-")}</td>
          <td>${escapeHtml(r.gender || "-")}</td>
          <td>${escapeHtml(r.comingFrom || "-")}</td>
          <td>${escapeHtml(r.category || "")}</td>
          <td>${r.present ? "Present" : "Absent"}</td>
          <td>${escapeHtml(formatDateTimeIst(r.createdAt))}</td>
        </tr>`
      )
      .join("");

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Kalyani Runverse - Registered Runners (${escapeHtml(selectedWeekLabel)})</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; color: #064e3b; }
          h1 { margin: 0 0 4px; font-size: 22px; }
          p { margin: 0 0 16px; font-size: 13px; color: #374151; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
          th { background-color: #065f46; color: #ffffff; }
          tr:nth-child(even) { background-color: #f0fdf4; }
        </style>
      </head>
      <body>
        <h1>Kalyani Runverse — Registered Runners List</h1>
        <p><strong>Event:</strong> ${escapeHtml(event.title)} | <strong>Cycle:</strong> ${escapeHtml(selectedWeekLabel)} | <strong>Date:</strong> ${escapeHtml(event.runDate)} (${escapeHtml(event.reportingTime)}) | <strong>Total:</strong> ${visibleRegistrations.length}</p>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Full Name</th>
              <th>WhatsApp</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Coming From</th>
              <th>Group / Pace</th>
              <th>Attendance</th>
              <th>Registered At (IST)</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  const displayedGallery = gallery.length > 0 ? gallery : FALLBACK_GALLERY;
  const visibleGallery = displayedGallery.slice(0, GALLERY_PREVIEW_LIMIT);
  const extraGalleryCount = Math.max(
    0,
    displayedGallery.length - GALLERY_PREVIEW_LIMIT
  );

  const activePaceOptions =
    event.paceOptions && event.paceOptions.length > 0
      ? event.paceOptions
      : DEFAULT_PACE_OPTIONS;

  const instagramHref = event.instagramLink || DEFAULT_EVENT.instagramLink;
  const facebookHref = event.facebookLink || DEFAULT_EVENT.facebookLink;
  const isLight = theme === "light";

  const closeDayLabel = DAY_NAMES[event.closeDay] || "Saturday";
  const reopenDayLabel = DAY_NAMES[event.reopenDay] || "Sunday";
  const closeTimeLabel = format12HrDisplay(event.closeTime, "07:00 PM");
  const reopenTimeLabel = format12HrDisplay(event.reopenTime, "02:00 PM");
  const scheduleBannerText = `Every Sunday | Registrations close ${closeDayLabel.slice(0, 3)} ${closeTimeLabel}, reopen ${reopenDayLabel.slice(0, 3)} ${reopenTimeLabel}`;

  const navLinks: [string, string][] = [
    ["#home", "Home"],
    ["#about", "How it works"],
    ["#sunday-runs", "Sunday run"],
    ["#gallery", "Gallery"],
    ["#contact", "Contact"],
  ];

  return (
    <div
      className={`rv-root ${isLight ? "rv-light" : ""} min-h-screen flex flex-col relative overflow-x-hidden`}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap');
        .rv-root {
          --bg:#0a100e; --bg2:#0d1512; --surface:#101a16; --soft:rgba(255,255,255,.05);
          --border:rgba(255,255,255,.10); --border-strong:rgba(255,255,255,.18);
          --text:#e6eee8; --head:#ffffff; --body:#a9bcb0; --muted:#93a79b;
          --accent:#fbbf24; --accent-hover:#fcd34d; --on-accent:#10150f; --accent-text:#fcd34d;
          --accent-soft:rgba(251,191,36,.10); --accent-line:rgba(251,191,36,.32);
          --header-bg:rgba(10,16,14,.85); --footer:#070c0a; --glow:rgba(52,211,153,.10);
          --ok:#6ee7b7; --ok-soft:rgba(52,211,153,.12); --err:#fca5a5; --err-soft:rgba(248,113,113,.12);
          --shadow:rgba(0,0,0,.45);
          --c1:#5eead4; --c1-soft:rgba(94,234,212,.12); --c1-line:rgba(94,234,212,.30);
          --c2:#fbbf24; --c2-soft:rgba(251,191,36,.12); --c2-line:rgba(251,191,36,.32);
          --c3:#93c5fd; --c3-soft:rgba(147,197,253,.12); --c3-line:rgba(147,197,253,.30);
          --glow2:rgba(251,191,36,.07);
          --brand-grad:linear-gradient(90deg,#6ee7b7 0%,#5eead4 45%,#fcd34d 100%);
          --ig:#f472b6; --fb:#60a5fa;
          font-family:'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
          background:var(--bg); color:var(--text); color-scheme:dark;
          transition:background-color .25s ease,color .25s ease;
        }
        .rv-root.rv-light {
          --bg:#f5f8f4; --bg2:#ebf0ea; --surface:#ffffff; --soft:rgba(16,40,28,.04);
          --border:rgba(16,40,28,.12); --border-strong:rgba(16,40,28,.22);
          --text:#1c2b24; --head:#0b1a13; --body:#41564b; --muted:#5f7468;
          --accent:#f5a30b; --accent-hover:#e09400; --on-accent:#1a1405; --accent-text:#a8540a;
          --accent-soft:rgba(245,163,11,.14); --accent-line:rgba(168,84,10,.30);
          --header-bg:rgba(245,248,244,.88); --footer:#e3eae2; --glow:rgba(16,185,129,.12);
          --ok:#047857; --ok-soft:rgba(16,185,129,.12); --err:#b91c1c; --err-soft:rgba(220,38,38,.10);
          --shadow:rgba(16,40,28,.15);
          --c1:#0f766e; --c1-soft:rgba(15,118,110,.10); --c1-line:rgba(15,118,110,.28);
          --c2:#b45309; --c2-soft:rgba(245,163,11,.14); --c2-line:rgba(180,83,9,.30);
          --c3:#1d4ed8; --c3-soft:rgba(29,78,216,.08); --c3-line:rgba(29,78,216,.25);
          --glow2:rgba(245,163,11,.16);
          --brand-grad:linear-gradient(90deg,#047857 0%,#0f766e 50%,#b45309 100%);
          --ig:#c13584; --fb:#1877f2;
          color-scheme:light;
        }
        .rv-display { font-family:'Bricolage Grotesque','DM Sans',system-ui,sans-serif; letter-spacing:-0.02em; }
        .rv-bg2 { background:var(--bg2); }
        .rv-surface { background:var(--surface); }
        .rv-soft { background:var(--soft); }
        .rv-bc { border-color:var(--border); }
        .rv-divide > * { border-color:var(--border); }
        .rv-head { color:var(--head); }
        .rv-text { color:var(--text); }
        .rv-body { color:var(--body); }
        .rv-muted { color:var(--muted); }
        .rv-accent-text { color:var(--accent-text); }
        .rv-accent-pill { color:var(--accent-text); background:var(--accent-soft); border:1px solid var(--accent-line); }
        .rv-header { background:var(--header-bg); }
        .rv-footer { background:var(--footer); }
        .rv-glow { background:radial-gradient(600px 320px at 12% 0%,var(--glow),transparent 70%),radial-gradient(520px 300px at 92% 8%,var(--glow2),transparent 70%); }
        .rv-shadow { box-shadow:0 24px 60px -24px var(--shadow); }
        .rv-btn-primary { background:var(--accent); color:var(--on-accent); font-weight:700; transition:background-color .2s ease; }
        .rv-btn-primary:hover { background:var(--accent-hover); }
        .rv-btn-ghost { border:1px solid var(--border-strong); color:var(--text); font-weight:600; transition:background-color .2s ease; }
        .rv-btn-ghost:hover { background:var(--soft); }
        .rv-input { background:var(--soft); border:1px solid var(--border); color:var(--text); }
        .rv-input::placeholder { color:var(--muted); opacity:.8; }
        .rv-input:focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft); }
        .rv-root select option { background:var(--surface); color:var(--text); }
        .rv-ok { color:var(--ok); background:var(--ok-soft); border:1px solid var(--ok-soft); }
        .rv-err { color:var(--err); background:var(--err-soft); border:1px solid var(--err-soft); }
        .rv-danger { color:var(--err); background:var(--err-soft); }
        .rv-link:hover { color:var(--head); }
        .rv-tint-1 { color:var(--c1); background:var(--c1-soft); border:1px solid var(--c1-line); }
        .rv-tint-2 { color:var(--c2); background:var(--c2-soft); border:1px solid var(--c2-line); }
        .rv-tint-3 { color:var(--c3); background:var(--c3-soft); border:1px solid var(--c3-line); }
        .rv-tc-1 { color:var(--c1); } .rv-tc-2 { color:var(--c2); } .rv-tc-3 { color:var(--c3); }
        .rv-top-1 { box-shadow:inset 0 3px 0 var(--c1); }
        .rv-top-2 { box-shadow:inset 0 3px 0 var(--c2); }
        .rv-top-3 { box-shadow:inset 0 3px 0 var(--c3); }
        .rv-brand-grad { background:var(--brand-grad); -webkit-background-clip:text; background-clip:text; color:transparent; -webkit-text-fill-color:transparent; }
        .rv-ig { color:var(--ig); display:inline-flex; }
        .rv-fb { color:var(--fb); display:inline-flex; }
        .rv-root { -webkit-text-size-adjust:100%; }
        @media (prefers-reduced-motion: reduce) { .rv-root * { transition:none !important; animation:none !important; } }
      `}</style>

      <div className="rv-glow pointer-events-none absolute inset-x-0 top-0 h-[520px] z-0" />

      {/* Top bar: social updates */}
      <div className="rv-bg2 rv-bc relative z-40 border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <a
            href={instagramHref}
            target="_blank"
            rel="noreferrer"
            className="rv-muted rv-link inline-flex items-center gap-2 min-w-0 transition"
          >
            <InstagramIcon size={15} />
            <span className="truncate">
              Follow us on Instagram<span className="hidden sm:inline"> for event updates</span>
            </span>
          </a>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={instagramHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rv-muted rv-link transition"
            >
              <InstagramIcon size={16} />
            </a>
            <a
              href={facebookHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rv-muted rv-link transition"
            >
              <FacebookIcon size={16} />
            </a>
            <a
              href={event.whatsappLink}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp community"
              className="rv-muted rv-link transition"
            >
              <MessageCircle size={16} />
            </a>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <header className="rv-header rv-bc sticky top-0 z-40 backdrop-blur-md border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <a href="#home" className="flex items-center gap-3 min-w-0">
            <img
              src="/images/logo.jpeg"
              alt="Kalyani Runverse Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-1 ring-[color:var(--border-strong)] shrink-0"
            />
            <div className="truncate">
              <span className="rv-display rv-head font-bold text-base sm:text-lg block leading-none truncate">
                Kalyani Runverse
              </span>
              <span className="rv-muted text-[10px] sm:text-[11px] block truncate mt-0.5">
                Run • Connect • Grow
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium rv-body">
            {navLinks.map(([href, label]) => (
              <a key={href} href={href} className="rv-link transition">
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              className="rv-btn-ghost inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs"
              aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            >
              {isLight ? <Moon size={15} /> : <Sun size={15} />}
              <span>{isLight ? "Dark mode" : "Light mode"}</span>
            </button>
            <button
              type="button"
              onClick={jumpToRegistrationForm}
              className="rv-btn-primary px-5 py-2 rounded-full"
            >
              {event.registrationMode === "free" ? "Join free" : `Join ₹${event.entryFee}`}
            </button>
          </nav>

          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="rv-btn-ghost p-2 rounded-full"
              aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            >
              {isLight ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              type="button"
              onClick={jumpToRegistrationForm}
              className="rv-btn-primary px-4 py-2 rounded-full text-xs"
            >
              {event.registrationMode === "free" ? "Join free" : `₹${event.entryFee}`}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rv-text p-2 rounded-lg hover:bg-[color:var(--soft)]"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="rv-bg2 rv-bc md:hidden border-t px-4 py-4 space-y-1 text-sm font-medium">
            {navLinks.map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="rv-body block py-2.5 px-3 rounded-lg hover:bg-[color:var(--soft)]"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                jumpToRegistrationForm();
              }}
              className="rv-btn-primary w-full text-center py-3 rounded-xl mt-2"
            >
              Register now
            </button>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1">
        {/* HERO */}
        <section
          id="home"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 md:pt-20 md:pb-16"
        >
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="rv-accent-pill inline-flex items-center gap-2 text-xs sm:text-sm rounded-full px-3.5 py-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--accent)]" />
                  Free entry, open to all ages
                </p>
                <span className="rv-accent-pill inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold rounded-full px-4 py-1.5">
                  Every Sunday
                </span>
              </div>

              <h1 className="rv-display font-extrabold leading-[0.95] break-words">
                <span className="rv-head block text-6xl sm:text-7xl lg:text-8xl">
                  Kalyani
                </span>
                <span className="rv-brand-grad block text-6xl sm:text-7xl lg:text-8xl pb-1">
                  Runverse
                </span>
              </h1>

              <p className="rv-display rv-head text-2xl sm:text-3xl font-bold leading-snug">
                No more boring Sundays.{" "}
                <span className="rv-accent-text">Happening every Sunday.</span>
              </p>

              <p className="rv-body text-base sm:text-lg max-w-xl leading-relaxed">
                Kalyani Runverse is a weekly community run for Kalyani,
                Haringhata and Barajaguli. Walk, jog or run at your own pace, enjoy
                free drinks afterwards, and win gifts in our mini tasks.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={jumpToRegistrationForm}
                  className="rv-btn-primary inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm sm:text-base"
                >
                  <span>
                    {event.registrationMode === "free"
                      ? "Join this Sunday, free"
                      : `Register now (₹${event.entryFee})`}
                  </span>
                  <ArrowRight size={18} />
                </button>

                <a
                  href={event.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="rv-btn-ghost inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm"
                >
                  <MessageCircle size={18} className="rv-accent-text" />
                  <span>Join WhatsApp group</span>
                </a>
              </div>

              <p className="rv-muted text-xs sm:text-sm font-medium">
                {scheduleBannerText}
              </p>

              <p className="rv-muted flex items-start gap-2 text-sm max-w-xl">
                <MapPin size={16} className="rv-accent-text shrink-0 mt-0.5" />
                <span>
                  Venue to be confirmed. We are looking at Kalyani, Haringhata and
                  Barajaguli. The final spot will be announced on WhatsApp,
                  Instagram and Facebook.
                </span>
              </p>
            </div>

            {/* Hero card */}
            <div className="lg:col-span-5">
              <div
                onClick={jumpToRegistrationForm}
                title="Click to register for this run"
                className="rv-surface rv-bc rv-shadow cursor-pointer rounded-3xl overflow-hidden border group"
              >
                <div className="relative h-56 sm:h-72 w-full">
                  <img
                    src="/images/logo.jpeg"
                    alt="Kalyani Runverse community run"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-xs text-amber-300 font-semibold block">
                        Every Sunday • Next run
                      </span>
                      <h2 className="rv-display text-xl font-bold text-white leading-snug truncate">
                        {loading ? "Loading..." : event.title}
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-[#10150f] shrink-0">
                      {event.registrationMode === "free" ? "Free entry" : `₹${event.entryFee}`}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <p className="rv-body text-sm leading-relaxed">{event.theme}</p>

                  <div className="space-y-3.5 text-sm">
                    {[
                      { icon: <Calendar size={17} />, label: "Date", value: event.runDate },
                      { icon: <Clock size={17} />, label: "Reporting time", value: event.reportingTime },
                      { icon: <MapPin size={17} />, label: "Venue", value: event.location },
                    ].map((row) => (
                      <div key={row.label} className="flex items-start gap-3">
                        <span className="rv-accent-text shrink-0 mt-0.5">{row.icon}</span>
                        <div className="min-w-0">
                          <span className="rv-muted text-xs block">{row.label}</span>
                          <span className="rv-head font-semibold break-words">{row.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rv-accent-text pt-1 flex items-center justify-between text-sm font-semibold">
                    <span>Reserve your spot</span>
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HIGHLIGHTS */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
          <div className="rv-surface rv-bc rounded-3xl border overflow-hidden">
            <div className="rv-divide grid md:grid-cols-3 md:divide-x divide-y md:divide-y-0">
              {[
                {
                  icon: <Coffee size={24} />,
                  n: 1,
                  tag: "Post-run hydration",
                  title: "Free drinks",
                  text: "Electrolyte and lemon-mint drinks for every runner, completely free.",
                },
                {
                  icon: <Gift size={24} />,
                  n: 2,
                  tag: "Every mini task",
                  title: "Winner gifts",
                  text: "Plank hold, relay and balance challenges. Every task has a winner and a gift.",
                },
                {
                  icon: <Users size={24} />,
                  n: 3,
                  tag: "Walk, jog or run",
                  title: "All ages welcome",
                  text: "Kids, college students, families and seniors are all welcome. Pick your own pace, no race pressure.",
                },
              ].map((item) => (
                <div key={item.title} className={`rv-top-${item.n} p-6 sm:p-8 space-y-4`}>
                  <div className={`rv-tint-${item.n} w-12 h-12 rounded-xl flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <div>
                    <p className={`rv-tc-${item.n} text-sm font-semibold`}>{item.tag}</p>
                    <h3 className="rv-display rv-head text-2xl font-bold mt-1">{item.title}</h3>
                  </div>
                  <p className="rv-body text-sm leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>

            <div className="rv-soft rv-bc border-t px-6 sm:px-8 py-4 flex flex-wrap items-center gap-2.5">
              <span className="rv-muted text-sm mr-1">Open to:</span>
              {WHO_CAN_JOIN.map((chip) => (
                <span
                  key={chip}
                  className="rv-bc rv-text px-3 py-1 rounded-full border text-xs sm:text-sm"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* HOW A SUNDAY WORKS */}
        <section id="about" className="rv-bg2 rv-bc py-14 sm:py-20 border-y">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-4 space-y-4">
              <h2 className="rv-display rv-head text-3xl sm:text-4xl font-extrabold leading-tight">
                A better Sunday in four simple steps.
              </h2>
              <p className="rv-body leading-relaxed">
                Whether you are a college student, a working professional or a
                senior who enjoys a morning walk, there is a place for you here.
                Meet new people and make your weekend count.
              </p>
            </div>

            <ol className="lg:col-span-8 grid sm:grid-cols-2 gap-4 sm:gap-5">
              {[
                {
                  icon: <Users size={20} />,
                  title: "Meet and warm up",
                  text: "Reach the meeting point and warm up together with the group.",
                },
                {
                  icon: <HeartPulse size={20} />,
                  title: "Go at your own pace",
                  text: "Brisk walk, light jog or a 5K+ run. There is a comfortable group for kids and seniors too.",
                },
                {
                  icon: <Trophy size={20} />,
                  title: "Play the mini tasks",
                  text: "Plank hold, sprint relay and balance challenges. Winners take home gifts.",
                },
                {
                  icon: <Camera size={20} />,
                  title: "Cool down together",
                  text: "Enjoy free drinks, a group photo and some good conversation before heading home.",
                },
              ].map((step, i) => (
                <li
                  key={step.title}
                  className="rv-surface rv-bc p-5 sm:p-6 rounded-2xl border flex gap-4"
                >
                  <div className={`rv-display rv-tint-${(i % 3) + 1} shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold`}>
                    {i + 1}
                  </div>
                  <div className="space-y-1.5">
                    <div className="rv-head flex items-center gap-2">
                      <span className="rv-accent-text">{step.icon}</span>
                      <h3 className="font-bold text-base">{step.title}</h3>
                    </div>
                    <p className="rv-body text-sm leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SUNDAY RUN + REGISTRATION */}
        <section
          id="sunday-runs"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20"
        >
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="rv-surface rv-bc lg:col-span-6 p-6 sm:p-8 rounded-3xl border space-y-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rv-soft rv-bc rv-body inline-block px-3 py-1 rounded-full text-xs font-semibold border">
                    This Sunday’s plan
                  </span>
                  <span className="rv-accent-pill inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold">
                    Every Sunday
                  </span>
                </div>
                <h2 className="rv-display rv-head text-2xl sm:text-3xl font-extrabold">
                  {event.title}
                </h2>
                <p className="rv-accent-text text-base sm:text-lg font-bold">
                  Every Sunday morning community run
                </p>
                <p className="rv-body text-sm sm:text-base">{event.theme}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rv-soft rv-bc p-4 rounded-2xl border">
                  <span className="rv-muted text-xs block">Date</span>
                  <strong className="rv-head text-sm sm:text-base">{event.runDate}</strong>
                </div>
                <div className="rv-soft rv-bc p-4 rounded-2xl border">
                  <span className="rv-muted text-xs block">Time</span>
                  <strong className="rv-head text-sm sm:text-base">{event.reportingTime}</strong>
                </div>
                <div className="rv-soft rv-bc sm:col-span-2 p-4 rounded-2xl border">
                  <span className="rv-muted text-xs block">Venue</span>
                  <strong className="rv-head text-sm sm:text-base">{event.location}</strong>
                </div>
              </div>

              <p className="rv-muted text-xs sm:text-sm font-medium">
                {scheduleBannerText}
              </p>

              <p className="rv-muted text-xs sm:text-sm">
                The exact venue will be shared on our WhatsApp group, Instagram
                and Facebook before the run.
              </p>

              <div className="rv-bc space-y-3 pt-5 border-t text-sm">
                <p className="rv-text flex items-start gap-3">
                  <Coffee size={18} className="rv-accent-text shrink-0 mt-0.5" />
                  <span>{event.perksNote}</span>
                </p>
                <p className="rv-text flex items-start gap-3">
                  <Gift size={18} className="rv-accent-text shrink-0 mt-0.5" />
                  <span>{event.tasksNote}</span>
                </p>
              </div>
            </div>

            {/* Registration Form Card */}
            <div
              id="register"
              className="rv-surface rv-bc lg:col-span-6 p-6 sm:p-8 rounded-3xl border space-y-5 scroll-mt-28"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="rv-accent-text text-sm font-medium">Registration</p>
                  <h3 className="rv-display rv-head text-2xl font-extrabold mt-0.5">
                    Book your Sunday spot
                  </h3>
                </div>
                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${
                    !cycle.isOpen
                      ? "rv-err"
                      : event.registrationMode === "free"
                      ? "rv-ok"
                      : "rv-accent-pill"
                  }`}
                >
                  {!cycle.isOpen
                    ? "Closed"
                    : event.registrationMode === "free"
                    ? "Free for now"
                    : `Fee: ₹${event.entryFee}`}
                </span>
              </div>

              <p className="rv-soft rv-bc rv-body text-sm border rounded-xl px-4 py-3">
                {event.paymentNote}
              </p>

              {!cycle.isOpen ? (
                <div className="space-y-4">
                  <div className="rv-soft rv-bc border rounded-2xl p-4 space-y-2 text-sm">
                    <p className="rv-head font-bold">
                      Registrations for this batch are closed.
                    </p>
                    <p className="rv-body text-xs sm:text-sm leading-relaxed">
                      Registrations reopen on{" "}
                      <strong className="rv-head">
                        {reopenDayLabel} at {reopenTimeLabel} IST
                      </strong>
                      . If you are genuinely dedicated and missed the window, please
                      contact{" "}
                      <strong className="rv-head">
                        {event.contactEmail || "kalyanirenvse@gmail.com"}
                      </strong>{" "}
                      or leave your details below so we can reach out if a spot opens.
                    </p>
                  </div>

                  {wlMessage && (
                    <div className="rv-ok text-xs sm:text-sm font-medium rounded-xl px-4 py-3">
                      {wlMessage}
                    </div>
                  )}

                  {!showWaitlistForm ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowWaitlistForm(true);
                        setWlError("");
                      }}
                      className="rv-btn-ghost w-full py-3 rounded-xl text-sm"
                    >
                      Join waiting list / Leave request
                    </button>
                  ) : (
                    <form onSubmit={handleWaitlistSubmit} className="space-y-3.5 pt-1">
                      <div>
                        <label className={labelCls}>Full name *</label>
                        <input
                          type="text"
                          required
                          value={wlName}
                          onChange={(e) => setWlName(e.target.value)}
                          placeholder="Your full name"
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label className={labelCls}>WhatsApp number *</label>
                        <input
                          type="tel"
                          required
                          value={wlPhone}
                          onChange={(e) => setWlPhone(e.target.value)}
                          placeholder="10-digit WhatsApp number"
                          className={inputCls}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className={labelCls}>Age *</label>
                          <input
                            type="number"
                            min={5}
                            max={100}
                            required
                            value={wlAge}
                            onChange={(e) => setWlAge(e.target.value)}
                            placeholder="e.g., 21"
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className={labelCls}>Gender</label>
                          <select
                            value={wlGender}
                            onChange={(e) => setWlGender(e.target.value)}
                            className={inputCls}
                          >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                            <option value="Prefer not to say">Prefer not to say</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className={labelCls}>Coming from: home, college or area *</label>
                        <input
                          type="text"
                          required
                          value={wlComingFrom}
                          onChange={(e) => setWlComingFrom(e.target.value)}
                          placeholder="e.g., Kalyani, Haringhata, Barajaguli"
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label className={labelCls}>Pace / group preference</label>
                        <select
                          value={wlCategory}
                          onChange={(e) => setWlCategory(e.target.value)}
                          className={inputCls}
                        >
                          {activePaceOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      {wlError && (
                        <p className="rv-err text-xs font-semibold rounded-lg px-3 py-2">
                          {wlError}
                        </p>
                      )}

                      <div className="flex gap-2.5">
                        <button
                          type="submit"
                          disabled={wlSubmitting}
                          className="rv-btn-primary flex-1 py-3 rounded-xl text-sm disabled:opacity-60"
                        >
                          {wlSubmitting ? "Submitting..." : "Submit waiting request"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowWaitlistForm(false)}
                          className="rv-btn-ghost px-4 py-3 rounded-xl text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className={labelCls}>Full name *</label>
                    <input
                      ref={nameInputRef}
                      type="text"
                      required
                      value={runnerName}
                      onChange={(e) => setRunnerName(e.target.value)}
                      placeholder="Your full name"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>WhatsApp number *</label>
                    <input
                      type="tel"
                      required
                      value={runnerPhone}
                      onChange={(e) => setRunnerPhone(e.target.value)}
                      placeholder="10-digit WhatsApp number"
                      className={inputCls}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Age *</label>
                      <input
                        type="number"
                        min={5}
                        max={100}
                        required
                        value={runnerAge}
                        onChange={(e) => setRunnerAge(e.target.value)}
                        placeholder="e.g., 21"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>Gender *</label>
                      <select
                        required
                        value={runnerGender}
                        onChange={(e) => setRunnerGender(e.target.value)}
                        className={inputCls}
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Email (optional)</label>
                    <input
                      type="email"
                      value={runnerEmail}
                      onChange={(e) => setRunnerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Coming from: home, college or area *</label>
                    <input
                      type="text"
                      required
                      value={runnerComingFrom}
                      onChange={(e) => setRunnerComingFrom(e.target.value)}
                      placeholder="e.g., Kalyani, Haringhata, Barajaguli or your college"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Pace / group preference</label>
                    <select
                      value={runnerCategory}
                      onChange={(e) => setRunnerCategory(e.target.value)}
                      className={inputCls}
                    >
                      {activePaceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {regError && (
                    <p className="rv-err text-sm font-medium rounded-lg px-3 py-2">{regError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={regSubmitting}
                    className="rv-btn-primary w-full py-3.5 rounded-xl disabled:opacity-60 text-sm sm:text-base"
                  >
                    {regSubmitting
                      ? "Registering..."
                      : event.registrationMode === "free"
                      ? "Confirm free registration"
                      : `Register spot (₹${event.entryFee})`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* GALLERY */}
        <section id="gallery" className="rv-bg2 rv-bc py-14 sm:py-20 border-y">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="rv-display rv-head text-3xl font-extrabold">Runverse gallery</h2>
              <p className="rv-muted text-sm">Tap any photo to view it full size.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {visibleGallery.map((item, idx) => {
                const showMoreBadge =
                  idx === visibleGallery.length - 1 && extraGalleryCount > 0;

                return (
                  <div
                    key={item._id}
                    onClick={() => setLightboxItem(item)}
                    className="rv-surface rv-bc group cursor-pointer rounded-2xl overflow-hidden border hover:border-[color:var(--border-strong)] transition"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rv-bg2">
                      <img
                        src={item.imageUrl}
                        alt={item.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      {showMoreBadge ? (
                        <div className="absolute inset-0 bg-black/65 flex flex-col items-center justify-center text-white">
                          <span className="rv-display text-3xl sm:text-4xl font-extrabold">
                            +{extraGalleryCount}
                          </span>
                          <span className="text-xs font-semibold text-amber-300 mt-1">
                            More photos
                          </span>
                        </div>
                      ) : (
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center">
                          <span className="opacity-0 group-hover:opacity-100 transition px-3.5 py-1.5 rounded-full bg-white text-[#10150f] text-xs font-bold flex items-center gap-1.5">
                            <ZoomIn size={15} /> View photo
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="rv-text text-sm font-medium">{item.caption}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center space-y-6"
        >
          <h2 className="rv-display rv-head text-3xl sm:text-5xl font-extrabold leading-tight">
            Ready for a Sunday that isn’t boring?
          </h2>
          <p className="rv-body max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Questions about the venue or timing? Message us on WhatsApp, Instagram
            or Facebook and we will get back to you.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 pt-1">
            <a
              href={event.whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="rv-btn-primary inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm"
            >
              <MessageCircle size={19} />
              <span>Join WhatsApp community</span>
            </a>

            <a
              href={instagramHref}
              target="_blank"
              rel="noreferrer"
              className="rv-btn-ghost inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm"
            >
              <span className="rv-ig"><InstagramIcon size={19} /></span>
              <span>Follow on Instagram</span>
            </a>

            <a
              href={facebookHref}
              target="_blank"
              rel="noreferrer"
              className="rv-btn-ghost inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm"
            >
              <span className="rv-fb"><FacebookIcon size={19} /></span>
              <span>Like on Facebook</span>
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="rv-footer rv-bc rv-muted relative z-10 border-t py-7 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center md:text-left">
            <img
              src="/images/logo.jpeg"
              alt="Kalyani Runverse"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <span className="rv-head font-semibold">© 2026 Kalyani Runverse</span>
            <span>Kalyani, Haringhata & Barajaguli, West Bengal</span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={instagramHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rv-btn-ghost p-2 rounded-full"
            >
              <InstagramIcon size={16} />
            </a>
            <a
              href={facebookHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rv-btn-ghost p-2 rounded-full"
            >
              <FacebookIcon size={16} />
            </a>
            <a
              href={event.whatsappLink}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp community"
              className="rv-btn-ghost p-2 rounded-full"
            >
              <MessageCircle size={16} />
            </a>
            <button
              type="button"
              onClick={() => {
                setAdminModalOpen(true);
                setAdminMsg("");
                setAdminErr("");
              }}
              className="rv-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs"
            >
              {adminUnlocked ? <Unlock size={14} /> : <Lock size={14} />}
              <span>Admin</span>
            </button>
          </div>
        </div>
      </footer>

      {/* REGISTRATION SUCCESS POP-UP */}
      {successPopup && (
        <div
          onClick={() => setSuccessPopup(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rv-surface rv-bc rv-text max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 rounded-3xl shadow-2xl border text-center space-y-5"
          >
            <div className="rv-ok w-14 h-14 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>

            <div className="space-y-1.5">
              <p className="rv-accent-text text-sm font-medium">Spot confirmed</p>
              <h3 className="rv-display rv-head text-2xl font-extrabold">You’re registered!</h3>
              <p className="rv-body text-sm">
                Welcome to Kalyani Runverse,{" "}
                <strong className="rv-head">{successPopup.name}</strong>. See you
                on Sunday morning.
              </p>
            </div>

            <div className="rv-soft rv-bc rv-body border rounded-2xl p-4 text-left text-xs space-y-1.5">
              <p><strong className="rv-head">Age:</strong> {successPopup.age} yrs</p>
              <p><strong className="rv-head">Gender:</strong> {successPopup.gender}</p>
              <p><strong className="rv-head">Coming from:</strong> {successPopup.comingFrom}</p>
              <p><strong className="rv-head">Group:</strong> {successPopup.category}</p>
              <p><strong className="rv-head">Session:</strong> {event.runDate}, {event.reportingTime}</p>
              <p><strong className="rv-head">Venue:</strong> {event.location}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={event.whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="rv-btn-primary flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs"
              >
                <MessageCircle size={16} />
                <span>Join WhatsApp group</span>
              </a>
              <button
                type="button"
                onClick={() => setSuccessPopup(null)}
                className="rv-btn-ghost py-3 px-5 rounded-xl text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMAGE LIGHTBOX */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-neutral-900 rounded-2xl overflow-hidden shadow-2xl border border-white/15"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 hover:bg-black text-white transition"
              aria-label="Close Image"
            >
              <X size={22} />
            </button>
            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.caption}
              className="w-full max-h-[80vh] object-contain bg-black"
            />
            <div className="px-4 sm:px-5 py-3.5 text-white text-xs sm:text-sm font-medium flex items-center justify-between gap-2">
              <span className="truncate">{lightboxItem.caption}</span>
              <span className="text-[11px] text-neutral-400 shrink-0">Kalyani Runverse</span>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN MODAL */}
      {adminModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="rv-surface rv-bc rv-text rounded-3xl border max-w-4xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl space-y-6">
            <div className="rv-bc flex items-center justify-between gap-3 border-b pb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="rv-accent-text shrink-0" size={24} />
                <div className="min-w-0">
                  <h3 className="rv-display rv-head text-lg sm:text-xl font-extrabold truncate">
                    Kalyani Runverse Admin
                  </h3>
                  <p className="rv-muted text-xs truncate">
                    Schedule, week-wise runners, attendance, waitlist and photos.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="p-2 rounded-full hover:bg-[color:var(--soft)] shrink-0"
                aria-label="Close admin"
              >
                <X size={20} />
              </button>
            </div>

            {!adminUnlocked ? (
              <form onSubmit={handleAdminLogin} className="space-y-4 max-w-sm">
                <div>
                  <label className={labelCls}>Admin PIN</label>
                  <input
                    type="password"
                    required
                    value={adminPinInput}
                    onChange={(e) => setAdminPinInput(e.target.value)}
                    placeholder="Enter admin PIN"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Admin password</label>
                  <input
                    type="password"
                    required
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    placeholder="Enter admin password"
                    className={inputCls}
                  />
                </div>
                {adminErr && (
                  <p className="rv-err text-xs font-semibold rounded-lg px-3 py-2">{adminErr}</p>
                )}
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="rv-btn-primary px-5 py-2.5 rounded-xl text-sm"
                >
                  {adminBusy ? "Verifying..." : "Unlock admin"}
                </button>
              </form>
            ) : (
              <div className="space-y-8">
                <div className="rv-soft rv-bc flex items-center justify-between border px-4 py-2.5 rounded-xl text-xs">
                  <span className="rv-text font-semibold">
                    Admin session active • Cycle: {cycle.weekLabel} ({cycle.isOpen ? "Open" : "Closed"})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminToken("");
                      setAdminMsg("");
                      setAdminErr("");
                      try {
                        window.localStorage.removeItem("rv-admin-token");
                      } catch {
                        /* ignore */
                      }
                    }}
                    className="font-bold hover:underline"
                    style={{ color: "var(--err)" }}
                  >
                    Lock / Logout
                  </button>
                </div>

                {adminMsg && (
                  <div className="rv-ok p-3 rounded-xl text-xs font-semibold">{adminMsg}</div>
                )}
                {adminErr && (
                  <div className="rv-err p-3 rounded-xl text-xs font-semibold">{adminErr}</div>
                )}

                <form onSubmit={handleSaveEvent} className="space-y-4">
                  <h4 className="rv-head rv-bc font-bold text-base border-b pb-2">
                    1. Sunday run, weekly schedule & registration settings
                  </h4>

                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className={labelCls}>Portal status / override</label>
                      <select
                        value={editEvent.scheduleOverride}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            scheduleOverride:
                              e.target.value === "open" || e.target.value === "closed"
                                ? e.target.value
                                : "auto",
                          })
                        }
                        className={inputCls}
                      >
                        <option value="auto">Automatic weekly schedule (IST)</option>
                        <option value="open">Force Open now</option>
                        <option value="closed">Force Closed now</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Waitlist / late contact email</label>
                      <input
                        type="email"
                        value={editEvent.contactEmail}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, contactEmail: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Weekly close day (IST)</label>
                      <select
                        value={editEvent.closeDay}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, closeDay: Number(e.target.value) })
                        }
                        className={inputCls}
                      >
                        {Object.entries(DAY_NAMES).map(([val, name]) => (
                          <option key={val} value={val}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Weekly close time (24h IST, e.g., 19:00 or 20:00)</label>
                      <input
                        type="time"
                        value={editEvent.closeTime}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, closeTime: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Weekly reopen day (IST)</label>
                      <select
                        value={editEvent.reopenDay}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, reopenDay: Number(e.target.value) })
                        }
                        className={inputCls}
                      >
                        {Object.entries(DAY_NAMES).map(([val, name]) => (
                          <option key={val} value={val}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Weekly reopen time (24h IST, e.g., 14:00)</label>
                      <input
                        type="time"
                        value={editEvent.reopenTime}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, reopenTime: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Event title</label>
                      <input
                        type="text"
                        value={editEvent.title}
                        onChange={(e) => setEditEvent({ ...editEvent, title: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Run theme / tagline</label>
                      <input
                        type="text"
                        value={editEvent.theme}
                        onChange={(e) => setEditEvent({ ...editEvent, theme: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Date (e.g., 2026-12-13 or Sunday, 13 Dec)</label>
                      <input
                        type="text"
                        value={editEvent.runDate}
                        onChange={(e) => setEditEvent({ ...editEvent, runDate: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Reporting time</label>
                      <input
                        type="text"
                        value={editEvent.reportingTime}
                        onChange={(e) => setEditEvent({ ...editEvent, reportingTime: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Venue / meeting location</label>
                      <input
                        type="text"
                        value={editEvent.location}
                        onChange={(e) => setEditEvent({ ...editEvent, location: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Free drinks / perks note</label>
                      <input
                        type="text"
                        value={editEvent.perksNote}
                        onChange={(e) => setEditEvent({ ...editEvent, perksNote: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Mini tasks and winner gifts note</label>
                      <input
                        type="text"
                        value={editEvent.tasksNote}
                        onChange={(e) => setEditEvent({ ...editEvent, tasksNote: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>
                        Pace / group options (comma separated)
                      </label>
                      <input
                        type="text"
                        value={paceOptionsText}
                        onChange={(e) => setPaceOptionsText(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Registration mode</label>
                      <select
                        value={editEvent.registrationMode}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            registrationMode: e.target.value === "paid" ? "paid" : "free",
                          })
                        }
                        className={inputCls}
                      >
                        <option value="free">Free (growth mode)</option>
                        <option value="paid">Paid entry</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Entry fee (₹), if paid</label>
                      <input
                        type="number"
                        value={editEvent.entryFee}
                        onChange={(e) => setEditEvent({ ...editEvent, entryFee: Number(e.target.value) })}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Registration / payment note</label>
                      <input
                        type="text"
                        value={editEvent.paymentNote}
                        onChange={(e) => setEditEvent({ ...editEvent, paymentNote: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>WhatsApp community link</label>
                      <input
                        type="url"
                        value={editEvent.whatsappLink}
                        onChange={(e) => setEditEvent({ ...editEvent, whatsappLink: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Instagram page link</label>
                      <input
                        type="url"
                        value={editEvent.instagramLink}
                        onChange={(e) => setEditEvent({ ...editEvent, instagramLink: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Facebook page link</label>
                      <input
                        type="url"
                        value={editEvent.facebookLink}
                        onChange={(e) => setEditEvent({ ...editEvent, facebookLink: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={adminBusy}
                    className="rv-btn-primary px-5 py-2.5 rounded-xl disabled:opacity-60 text-sm"
                  >
                    {adminBusy ? "Saving..." : "Save changes"}
                  </button>
                </form>

                <div className="space-y-4">
                  <h4 className="rv-head rv-bc font-bold text-base border-b pb-2 flex items-center gap-2">
                    <ImageIcon size={18} />
                    <span>2. Upload and delete gallery photos</span>
                  </h4>

                  <form
                    onSubmit={handleUploadGallery}
                    className="rv-soft rv-bc space-y-3 p-4 rounded-2xl border"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="rv-btn-ghost cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs">
                        <Upload size={16} className="rv-accent-text" />
                        <span>
                          {selectedFileName ? `Selected: ${selectedFileName}` : "Choose photo from device"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </label>

                      <input
                        type="text"
                        required
                        value={newPhotoCaption}
                        onChange={(e) => setNewPhotoCaption(e.target.value)}
                        placeholder="Photo caption (e.g., Sunday #1 community squad)"
                        className="rv-input flex-1 min-w-48 px-3.5 py-2.5 rounded-xl text-base sm:text-xs"
                      />

                      <button
                        type="submit"
                        disabled={adminBusy || !selectedImageData}
                        className="rv-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl disabled:opacity-50 text-xs"
                      >
                        <Upload size={15} />
                        <span>{adminBusy ? "Uploading..." : "Upload photo"}</span>
                      </button>
                    </div>

                    {selectedImageData && (
                      <div className="flex items-center gap-3 pt-1">
                        <img
                          src={selectedImageData}
                          alt="Preview"
                          className="w-16 h-16 rounded-lg object-cover border border-(--border-strong)"
                        />
                        <span className="rv-body text-xs">
                          Ready to upload. Add a caption and click <strong className="rv-head">Upload photo</strong>.
                        </span>
                      </div>
                    )}
                  </form>

                  {gallery.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                      {gallery.map((g) => (
                        <div
                          key={g._id}
                          className="rv-soft rv-bc flex items-center justify-between gap-3 p-2.5 rounded-xl border"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={g.imageUrl}
                              alt={g.caption}
                              className="w-12 h-12 rounded-lg object-cover shrink-0"
                            />
                            <span className="rv-text text-xs font-semibold truncate">{g.caption}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteGallery(g._id)}
                            disabled={adminBusy}
                            className="rv-danger inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold shrink-0"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rv-muted text-xs">No custom photos uploaded yet.</p>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="rv-bc flex flex-wrap items-center justify-between gap-3 border-b pb-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="rv-head font-bold text-base">
                        3. Registered runners ({visibleRegistrations.length})
                      </h4>

                      <select
                        value={effectiveWeekKey}
                        onChange={(e) => setSelectedWeekKey(e.target.value)}
                        className="rv-input px-3 py-1.5 rounded-lg text-xs"
                      >
                        {weekOptions.map((w) => (
                          <option key={w.key} value={w.key}>
                            {w.label}
                          </option>
                        ))}
                        <option value="ALL">All weeks</option>
                      </select>
                    </div>

                    {visibleRegistrations.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDownloadExcel}
                          className="rv-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs"
                        >
                          <FileSpreadsheet size={15} className="rv-accent-text" />
                          <span>Download Excel</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadPDF}
                          className="rv-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs"
                        >
                          <FileText size={15} className="rv-accent-text" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="rv-soft rv-bc border rounded-2xl p-3.5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center gap-4">
                      <span>
                        <strong className="rv-head">Total:</strong> {summaryStats.total}
                      </span>
                      <span>
                        <strong className="rv-head">Male:</strong> {summaryStats.male}
                      </span>
                      <span>
                        <strong className="rv-head">Female:</strong> {summaryStats.female}
                      </span>
                      <span>
                        <strong className="rv-head">Present:</strong> {summaryStats.presentCount}
                      </span>
                    </div>
                    {summaryStats.paceCounts.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {summaryStats.paceCounts.map(([pace, count]) => (
                          <span
                            key={pace}
                            className="rv-surface rv-bc rv-body border px-2.5 py-1 rounded-full text-[11px]"
                          >
                            {pace}: <strong className="rv-head">{count}</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {visibleRegistrations.length === 0 ? (
                    <p className="rv-muted text-xs">No registrations in this week section yet.</p>
                  ) : (
                    <div className="rv-bc overflow-x-auto rounded-xl border max-h-72 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="rv-bg2 rv-head sticky top-0">
                          <tr>
                            <th className="py-2.5 px-3">#</th>
                            <th className="py-2.5 px-3">Present</th>
                            <th className="py-2.5 px-3">Full name</th>
                            <th className="py-2.5 px-3">WhatsApp</th>
                            <th className="py-2.5 px-3">Age</th>
                            <th className="py-2.5 px-3">Gender</th>
                            <th className="py-2.5 px-3">Coming from</th>
                            <th className="py-2.5 px-3">Group / pace</th>
                            <th className="py-2.5 px-3">Registered at</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="rv-divide divide-y rv-surface">
                          {visibleRegistrations.map((r, index) => (
                            <tr key={r._id} className="hover:bg-(--soft) transition">
                              <td className="rv-accent-text py-2.5 px-3 font-semibold">{index + 1}</td>
                              <td className="py-2.5 px-3">
                                <input
                                  type="checkbox"
                                  checked={Boolean(r.present)}
                                  onChange={() => handleToggleAttendance(r._id)}
                                  aria-label={`Mark ${r.name} present`}
                                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                                />
                              </td>
                              <td className="rv-head py-2.5 px-3 font-bold whitespace-nowrap">{r.name}</td>
                              <td className="rv-body py-2.5 px-3 whitespace-nowrap">{r.phone}</td>
                              <td className="rv-body py-2.5 px-3 whitespace-nowrap">{r.age || "-"}</td>
                              <td className="rv-body py-2.5 px-3 whitespace-nowrap">{r.gender || "-"}</td>
                              <td className="rv-body py-2.5 px-3">{r.comingFrom || "-"}</td>
                              <td className="rv-body py-2.5 px-3">{r.category}</td>
                              <td className="rv-muted py-2.5 px-3 whitespace-nowrap">
                                {formatDateTimeIst(r.createdAt)}
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRegistration(r._id)}
                                  className="rv-danger inline-flex items-center gap-1 px-2 py-1 rounded font-bold"
                                  title="Remove runner"
                                >
                                  <Trash2 size={13} />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="rv-head rv-bc font-bold text-base border-b pb-2">
                    4. Waiting list / Late requests ({waitlist.length})
                  </h4>

                  {waitlist.length === 0 ? (
                    <p className="rv-muted text-xs">No waiting list requests yet.</p>
                  ) : (
                    <div className="rv-bc overflow-x-auto rounded-xl border max-h-60 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="rv-bg2 rv-head sticky top-0">
                          <tr>
                            <th className="py-2.5 px-3">#</th>
                            <th className="py-2.5 px-3">Full name</th>
                            <th className="py-2.5 px-3">WhatsApp</th>
                            <th className="py-2.5 px-3">Age</th>
                            <th className="py-2.5 px-3">Coming from</th>
                            <th className="py-2.5 px-3">Group / pace</th>
                            <th className="py-2.5 px-3">Requested at</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="rv-divide divide-y rv-surface">
                          {waitlist.map((w, idx) => (
                            <tr key={w._id} className="hover:bg-(--soft) transition">
                              <td className="rv-accent-text py-2.5 px-3 font-semibold">{idx + 1}</td>
                              <td className="rv-head py-2.5 px-3 font-bold whitespace-nowrap">{w.name}</td>
                              <td className="rv-body py-2.5 px-3 whitespace-nowrap">{w.phone}</td>
                              <td className="rv-body py-2.5 px-3 whitespace-nowrap">{w.age || "-"}</td>
                              <td className="rv-body py-2.5 px-3">{w.comingFrom || "-"}</td>
                              <td className="rv-body py-2.5 px-3">{w.category}</td>
                              <td className="rv-muted py-2.5 px-3 whitespace-nowrap">
                                {formatDateTimeIst(w.createdAt)}
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWaitlist(w._id)}
                                  className="rv-danger inline-flex items-center gap-1 px-2 py-1 rounded font-bold"
                                >
                                  <Trash2 size={13} />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}