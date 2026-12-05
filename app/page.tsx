"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  Coffee,
  Trophy,
  HeartPulse,
  Users,
  Camera,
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
} from "lucide-react";

interface EventConfigType {
  title: string;
  theme: string;
  runDate: string;
  reportingTime: string;
  location: string;
  perksNote: string;
  tasksNote: string;
  registrationMode: "free" | "paid";
  entryFee: number;
  paymentNote: string;
  whatsappLink: string;
  instagramLink: string;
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
  email?: string;
  comingFrom: string;
  category: string;
  mode: "free" | "paid";
  createdAt: string;
}

interface ConfirmedRunnerPopup {
  name: string;
  age: string;
  comingFrom: string;
  category: string;
  mode: "free" | "paid";
}

const DEFAULT_EVENT: EventConfigType = {
  title: "Kalyani Sunday Run",
  theme: "5K Riverfront & Fog Jog + Fun Tasks & Winner Gifts",
  runDate: "2026-12-06",
  reportingTime: "06:00 AM",
  location: "Kalyani Riverfront / Central Park Gate",
  perksNote: "Free electrolyte & lemon-mint hydration drinks for all runners",
  tasksNote: "Fun mini tasks & relay games — exciting gifts for task winners!",
  registrationMode: "free",
  entryFee: 0,
  paymentNote: "Free entry for now — paid passes will be announced later",
  whatsappLink: "https://chat.whatsapp.com/",
  instagramLink: "https://www.instagram.com/",
};

const FALLBACK_GALLERY: GalleryItemType[] = [
  {
    _id: "sample-1",
    imageUrl: "/images/logo.jpeg",
    caption: "Kalyani Runverse — Run • Connect • Grow",
  },
];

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

export default function HomePage() {
  const [event, setEvent] = useState<EventConfigType>(DEFAULT_EVENT);
  const [gallery, setGallery] = useState<GalleryItemType[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Lightbox Modal for Enlarging Gallery Photos
  const [lightboxItem, setLightboxItem] = useState<GalleryItemType | null>(null);

  // Registration Form State
  const [runnerName, setRunnerName] = useState("");
  const [runnerPhone, setRunnerPhone] = useState("");
  const [runnerAge, setRunnerAge] = useState("");
  const [runnerEmail, setRunnerEmail] = useState("");
  const [runnerComingFrom, setRunnerComingFrom] = useState("");
  const [runnerCategory, setRunnerCategory] = useState(
    "All-Rounder (Walk + Jog + Tasks)"
  );
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState("");
  const [successPopup, setSuccessPopup] = useState<ConfirmedRunnerPopup | null>(
    null
  );

  // Admin State
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [adminMsg, setAdminMsg] = useState("");
  const [adminErr, setAdminErr] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);

  // Editable Event State in Admin
  const [editEvent, setEditEvent] = useState<EventConfigType>(DEFAULT_EVENT);

  // Direct Image Upload State in Admin
  const [selectedImageData, setSelectedImageData] = useState("");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");

  const adminUnlocked = Boolean(adminToken);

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
        setEvent(data.event);
        setEditEvent(data.event);
      }
      if (Array.isArray(data.gallery)) {
        setGallery(data.gallery);
      }
      if (Array.isArray(data.registrations)) {
        setRegistrations(data.registrations);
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

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError("");
    setRegSubmitting(true);

    const submittedName = runnerName.trim();
    const submittedAge = runnerAge.trim();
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
          email: runnerEmail.trim(),
          comingFrom: submittedComingFrom,
          category: submittedCategory,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Something went wrong");
      } else {
        setRunnerName("");
        setRunnerPhone("");
        setRunnerAge("");
        setRunnerEmail("");
        setRunnerComingFrom("");
        setSuccessPopup({
          name: submittedName,
          age: submittedAge,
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
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: adminToken,
          action: "updateEvent",
          eventData: editEvent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminErr(data.error || "Update failed");
      } else {
        setEvent(data.event);
        setEditEvent(data.event);
        setAdminMsg(data.message || "Sunday Run settings saved!");
      }
    } catch {
      setAdminErr("Failed to save event details.");
    } finally {
      setAdminBusy(false);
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
      setAdminErr("Photo read nahi ho payi. Koi dusri JPG/PNG file try karo.");
    }
  }

  async function handleUploadGallery(e: React.FormEvent) {
    e.preventDefault();
    setAdminMsg("");
    setAdminErr("");

    if (!selectedImageData) {
      setAdminErr("Pehle ek photo file select karo.");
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

  function handleDownloadExcel() {
    if (registrations.length === 0) return;

    const headers = [
      "S.No",
      "Full Name",
      "WhatsApp Number",
      "Age",
      "Coming From (Place)",
      "Group / Pace",
      "Email",
      "Mode",
      "Registered At",
    ];

    const rows = registrations.map((r, idx) => [
      String(idx + 1),
      r.name || "",
      r.phone || "",
      r.age || "",
      r.comingFrom || "",
      r.category || "",
      r.email || "",
      r.mode || "free",
      r.createdAt ? new Date(r.createdAt).toLocaleString("en-IN") : "",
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
    link.download = `Kalyani_Runverse_Runners_${event.runDate || "list"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleDownloadPDF() {
    if (registrations.length === 0) return;

    const printWin = window.open("", "_blank", "width=1000,height=750");
    if (!printWin) {
      setAdminErr("Pop-up blocked! Browser mein pop-up allow karke PDF try karo.");
      return;
    }

    const tableRows = registrations
      .map(
        (r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${escapeHtml(r.name || "")}</strong></td>
          <td>${escapeHtml(r.phone || "")}</td>
          <td>${escapeHtml(r.age || "-")}</td>
          <td>${escapeHtml(r.comingFrom || "-")}</td>
          <td>${escapeHtml(r.category || "")}</td>
          <td>${escapeHtml(r.email || "-")}</td>
        </tr>`
      )
      .join("");

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Kalyani Runverse - Registered Runners (${escapeHtml(event.runDate)})</title>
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
        <p><strong>Event:</strong> ${escapeHtml(event.title)} | <strong>Date:</strong> ${escapeHtml(event.runDate)} (${escapeHtml(event.reportingTime)}) | <strong>Spot:</strong> ${escapeHtml(event.location)} | <strong>Total:</strong> ${registrations.length}</p>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Full Name</th>
              <th>WhatsApp</th>
              <th>Age</th>
              <th>Coming From</th>
              <th>Group / Pace</th>
              <th>Email</th>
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

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#e1ece5] via-[#eef5f1] to-[#d8e6df] text-emerald-950 relative overflow-x-hidden">
      {/* Ambient Mist & Sunrise Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-72 sm:w-[28rem] h-72 sm:h-[28rem] rounded-full bg-teal-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-80 sm:w-[32rem] h-72 sm:h-80 rounded-full bg-amber-200/40 blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-emerald-900/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <a href="#home" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/images/logo.jpeg"
              alt="Kalyani Runverse Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-2 ring-emerald-700/30 shadow-sm shrink-0"
            />
            <div className="truncate">
              <span className="font-extrabold tracking-tight text-base sm:text-lg text-emerald-950 block leading-none truncate">
                KALYANI RUNVERSE
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.18em] sm:tracking-[0.22em] text-amber-700 uppercase block truncate">
                Run • Connect • Grow
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-emerald-900">
            <a href="#home" className="hover:text-amber-700 transition">
              Home
            </a>
            <a href="#about" className="hover:text-amber-700 transition">
              About
            </a>
            <a href="#sunday-runs" className="hover:text-amber-700 transition">
              Sunday Runs
            </a>
            <a href="#gallery" className="hover:text-amber-700 transition">
              Gallery
            </a>
            <a href="#contact" className="hover:text-amber-700 transition">
              Contact
            </a>
            <button
              type="button"
              onClick={jumpToRegistrationForm}
              className="px-4 py-2 rounded-full bg-emerald-800 text-white font-semibold hover:bg-emerald-900 transition shadow-sm"
            >
              {event.registrationMode === "free"
                ? "Join Free"
                : `Join ₹${event.entryFee}`}
            </button>
          </nav>

          {/* Mobile Quick Join + Menu Toggle */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={jumpToRegistrationForm}
              className="px-3 py-1.5 rounded-full bg-emerald-800 text-white text-xs font-bold shadow-sm"
            >
              {event.registrationMode === "free" ? "Join Free" : `₹${event.entryFee}`}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-emerald-900 hover:bg-emerald-900/10"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-md border-b border-emerald-900/10 px-4 py-4 space-y-2.5 text-sm font-semibold">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-emerald-50"
            >
              Home
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-emerald-50"
            >
              About
            </a>
            <a
              href="#sunday-runs"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-emerald-50"
            >
              Sunday Runs
            </a>
            <a
              href="#gallery"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-emerald-50"
            >
              Gallery
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-2 rounded-lg hover:bg-emerald-50"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                jumpToRegistrationForm();
              }}
              className="w-full text-center py-3 rounded-xl bg-emerald-800 text-white font-bold mt-1"
            >
              Register Now
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1">
        {/* HERO SECTION */}
        <section
          id="home"
          className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-14 md:pt-16 md:pb-24"
        >
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-900/10 border border-emerald-800/15 text-emerald-900 text-xs font-semibold">
                <Sparkles size={14} className="text-amber-600 shrink-0" />
                <span>Open For All Ages • Kalyani’s Weekly Sunday Run Club</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-emerald-950 leading-[1.1]">
                Morning Fog, River Breeze &{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-800 via-teal-700 to-amber-600">
                  Gifts, Drinks & Pure Vibes.
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-emerald-900/85 max-w-xl leading-relaxed">
                Har Sunday subah Kalyani ke riverfront aur green trails par milo —
                paced running,{" "}
                <strong className="text-emerald-950">free refreshment drinks</strong>,
                fun mini tasks ke winners ke liye{" "}
                <strong className="text-amber-800">exciting gifts</strong>, aur
                sabhi age groups (kids, youth, adults & seniors) ke liye welcoming
                fitness vibes!
              </p>

              {/* Highlight Pills */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-lg">
                <div className="p-2.5 sm:p-3 rounded-2xl bg-white/85 border border-emerald-900/10 text-center shadow-sm">
                  <Coffee
                    size={18}
                    className="mx-auto text-emerald-700 mb-1"
                  />
                  <span className="text-[11px] sm:text-xs font-bold block text-emerald-950">
                    Free Drinks
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-emerald-800/75 leading-tight block">
                    Post-Run Hydration
                  </span>
                </div>
                <div className="p-2.5 sm:p-3 rounded-2xl bg-white/85 border border-emerald-900/10 text-center shadow-sm">
                  <Gift size={18} className="mx-auto text-amber-600 mb-1" />
                  <span className="text-[11px] sm:text-xs font-bold block text-emerald-950">
                    Winner Gifts
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-emerald-800/75 leading-tight block">
                    Every Mini Task
                  </span>
                </div>
                <div className="p-2.5 sm:p-3 rounded-2xl bg-white/85 border border-emerald-900/10 text-center shadow-sm">
                  <Users size={18} className="mx-auto text-teal-700 mb-1" />
                  <span className="text-[11px] sm:text-xs font-bold block text-emerald-950">
                    All Ages
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-emerald-800/75 leading-tight block">
                    Walk, Jog or Run
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={jumpToRegistrationForm}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold shadow-md transition"
                >
                  <span>
                    {event.registrationMode === "free"
                      ? "Join Next Sunday (Free)"
                      : `Register Now (₹${event.entryFee})`}
                  </span>
                  <ArrowRight size={18} />
                </button>

                <a
                  href={event.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/90 hover:bg-white text-emerald-950 border border-emerald-900/15 text-sm font-semibold shadow-sm transition"
                >
                  <MessageCircle size={18} className="text-emerald-700" />
                  <span>WhatsApp Group</span>
                </a>
              </div>
            </div>

            {/* Hero Right Visual + Clickable Live Run Card */}
            <div className="lg:col-span-5">
              <div
                onClick={jumpToRegistrationForm}
                title="Click to register for this run"
                className="cursor-pointer rounded-3xl overflow-hidden bg-white/90 backdrop-blur-md border border-white shadow-xl hover:shadow-2xl transition group"
              >
                <div className="relative h-56 sm:h-72 w-full">
                  <img
                    src="/images/logo.jpeg"
                    alt="Kalyani Runverse Sunrise River Run"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/20 to-transparent" />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-semibold flex items-center gap-1 backdrop-blur-sm">
                    Tap to Register <ArrowRight size={12} />
                  </span>
                  <div className="absolute bottom-4 left-4 sm:left-5 right-4 sm:right-5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-amber-300 font-bold block">
                        Upcoming Session
                      </span>
                      <h2 className="text-lg sm:text-xl font-bold leading-snug truncate">
                        {loading ? "Loading..." : event.title}
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-amber-500 text-emerald-950 shadow shrink-0">
                      {event.registrationMode === "free"
                        ? "FREE ENTRY"
                        : `₹${event.entryFee}`}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-3.5 sm:space-y-4">
                  <p className="text-xs sm:text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200/70 rounded-xl px-3.5 py-2.5">
                    {event.theme}
                  </p>

                  <div className="space-y-2.5 text-xs sm:text-sm text-emerald-950">
                    <div className="flex items-center gap-3">
                      <Calendar size={17} className="text-emerald-700 shrink-0" />
                      <span>
                        <strong>Date:</strong> {event.runDate}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock size={17} className="text-emerald-700 shrink-0" />
                      <span>
                        <strong>Reporting Time:</strong> {event.reportingTime}
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin
                        size={17}
                        className="text-amber-700 shrink-0 mt-0.5"
                      />
                      <span>
                        <strong>Ground / Spot:</strong> {event.location}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT & WEEKLY EXPERIENCE */}
        <section
          id="about"
          className="py-12 sm:py-16 bg-white/70 backdrop-blur-sm border-y border-emerald-900/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8 sm:space-y-10">
            <div className="max-w-2xl space-y-2.5 sm:space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Why Join Kalyani Runverse
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
                Har Age Group Ke Liye Ek Energetic Sunday Ritual.
              </h2>
              <p className="text-emerald-900/80 text-sm sm:text-base leading-relaxed">
                Chahe aap school/college student ho, working professional ho, ya
                morning walk pasand karne wale senior — yahan har kisi ke liye
                apni pace par chalne, daudne aur jeetne ka mauka hai.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="p-5 sm:p-6 rounded-2xl bg-white/95 border border-emerald-900/10 shadow-sm space-y-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <HeartPulse size={20} />
                </div>
                <h3 className="font-bold text-base sm:text-lg">All Ages & Paces</h3>
                <p className="text-xs sm:text-sm text-emerald-900/75 leading-relaxed">
                  Kids, youth, parents aur seniors — sabke liye alag comfort
                  groups (brisk walk, light jog, aur 5K+ run).
                </p>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-white/95 border border-emerald-900/10 shadow-sm space-y-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Coffee size={20} />
                </div>
                <h3 className="font-bold text-base sm:text-lg">Free Refreshment Drinks</h3>
                <p className="text-xs sm:text-sm text-emerald-900/75 leading-relaxed">
                  Run complete karne ke baad sabhi participants ke liye free
                  electrolyte, lemon-mint aur energy hydration drinks!
                </p>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-white/95 border border-emerald-900/10 shadow-sm space-y-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <Gift size={20} />
                </div>
                <h3 className="font-bold text-base sm:text-lg">Gifts For Task Winners</h3>
                <p className="text-xs sm:text-sm text-emerald-900/75 leading-relaxed">
                  Plank hold, sprint relay, balance challenge aur chhote-chhote
                  fun tasks ke winners ko milenge exciting gifts & goodies!
                </p>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-white/95 border border-emerald-900/10 shadow-sm space-y-2.5">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                  <Users size={20} />
                </div>
                <h3 className="font-bold text-base sm:text-lg">Connect & Grow</h3>
                <p className="text-xs sm:text-sm text-emerald-900/75 leading-relaxed">
                  Kalyani ke positive fitness-minded logon se milo, naye dost
                  banao, aur weekend ko productive banao.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SUNDAY RUNS + REGISTRATION */}
        <section
          id="sunday-runs"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10"
        >
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            {/* Schedule & Perks Card */}
            <div className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-emerald-950 text-emerald-50 shadow-xl space-y-5 sm:space-y-6">
              <div className="flex items-center justify-between gap-3">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-800 text-emerald-200">
                  This Sunday’s Plan
                </span>
                <span className="text-xs text-amber-300 font-semibold">
                  All Ages Welcome
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {event.title}
                </h2>
                <p className="text-emerald-200/90 text-xs sm:text-base">
                  {event.theme}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-1">
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10">
                  <span className="text-[11px] text-emerald-300 block">Date</span>
                  <strong className="text-sm sm:text-base text-white">
                    {event.runDate}
                  </strong>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10">
                  <span className="text-[11px] text-emerald-300 block">Time</span>
                  <strong className="text-sm sm:text-base text-white">
                    {event.reportingTime}
                  </strong>
                </div>
                <div className="sm:col-span-2 p-3.5 sm:p-4 rounded-2xl bg-white/10 border border-white/10">
                  <span className="text-[11px] text-emerald-300 block">
                    Ground / Meeting Point
                  </span>
                  <strong className="text-sm sm:text-base text-white">
                    {event.location}
                  </strong>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/10 text-xs sm:text-sm">
                <p className="flex items-start gap-2.5 text-emerald-100">
                  <Coffee size={17} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>{event.perksNote}</span>
                </p>
                <p className="flex items-start gap-2.5 text-emerald-100">
                  <Trophy size={17} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>{event.tasksNote}</span>
                </p>
              </div>
            </div>

            {/* Registration Form Card */}
            <div
              id="register"
              className="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-white/95 backdrop-blur-md border border-emerald-900/10 shadow-lg space-y-5 sm:space-y-6 scroll-mt-20"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-700">
                    Spot Registration • All Ages
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-950 mt-0.5">
                    Book Your Sunday Spot
                  </h3>
                </div>
                <span
                  className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold shrink-0 ${
                    event.registrationMode === "free"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {event.registrationMode === "free"
                    ? "100% FREE NOW"
                    : `FEE: ₹${event.entryFee}`}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-emerald-900/75 bg-emerald-50/90 border border-emerald-200/70 rounded-xl px-3.5 py-2.5">
                {event.paymentNote}
              </p>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    ref={nameInputRef}
                    type="text"
                    required
                    value={runnerName}
                    onChange={(e) => setRunnerName(e.target.value)}
                    placeholder="Apna naam likho (e.g., Aritra)"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1.5">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={runnerPhone}
                    onChange={(e) => setRunnerPhone(e.target.value)}
                    placeholder="10-digit WhatsApp number"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1.5">
                      Age *
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={100}
                      required
                      value={runnerAge}
                      onChange={(e) => setRunnerAge(e.target.value)}
                      placeholder="e.g., 21"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1.5">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={runnerEmail}
                      onChange={(e) => setRunnerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1.5">
                    Coming From — Home / College / Area *
                  </label>
                  <input
                    type="text"
                    required
                    value={runnerComingFrom}
                    onChange={(e) => setRunnerComingFrom(e.target.value)}
                    placeholder="e.g., Kalyani Block A / College / Home"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900 mb-1.5">
                    Pace / Group Preference (All Ages Welcome)
                  </label>
                  <select
                    value={runnerCategory}
                    onChange={(e) => setRunnerCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-700 text-sm"
                  >
                    <option value="All-Rounder (Walk + Jog + Tasks)">
                      All-Rounder (Walk + Jog + Fun Tasks)
                    </option>
                    <option value="Kids & Seniors Friendly Walk / Light Jog">
                      Kids & Seniors Friendly Walk / Light Jog
                    </option>
                    <option value="3K / Walk + Light Jog (First Timers)">
                      3K / Walk + Light Jog (First Timers)
                    </option>
                    <option value="5K / Beginner Friendly">
                      5K / Beginner Friendly Run
                    </option>
                    <option value="7K+ / Regular Pace">
                      7K+ / Regular Pace Run
                    </option>
                  </select>
                </div>

                {regError && (
                  <p className="text-sm text-red-600 font-medium">{regError}</p>
                )}

                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="w-full py-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-bold text-sm shadow-md transition"
                >
                  {regSubmitting
                    ? "Registering..."
                    : event.registrationMode === "free"
                    ? "Confirm Free Registration"
                    : `Register Spot (₹${event.entryFee})`}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* GALLERY SECTION (CLICK TO ENLARGE) */}
        <section
          id="gallery"
          className="py-12 sm:py-16 bg-white/70 backdrop-blur-sm border-y border-emerald-900/10"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 sm:space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                  Community Moments
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-0.5">
                  Runverse Gallery
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-emerald-900/75">
                Kisi bhi photo par tap karke bada view dekho.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {displayedGallery.map((item) => (
                <div
                  key={item._id}
                  onClick={() => setLightboxItem(item)}
                  className="group cursor-pointer rounded-2xl overflow-hidden bg-white border border-emerald-900/10 shadow-sm hover:shadow-lg transition"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-emerald-100">
                    <img
                      src={item.imageUrl}
                      alt={item.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition px-3.5 py-1.5 rounded-full bg-white/90 text-emerald-950 text-xs font-bold flex items-center gap-1.5 shadow">
                        <ZoomIn size={15} /> View Full Photo
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 sm:p-4">
                    <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                      {item.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT & SOCIALS */}
        <section
          id="contact"
          className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center space-y-5 sm:space-y-6"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Stay Connected
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-emerald-950">
            Ready to Run With Us This Sunday?
          </h2>
          <p className="text-emerald-900/80 max-w-xl mx-auto text-xs sm:text-base">
            Koi bhi sawaal ho ya location pin chahiye ho — seedha hamare
            WhatsApp community group ya Instagram page par DM karo.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 pt-1">
            <a
              href={event.whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold shadow-md transition"
            >
              <MessageCircle size={19} />
              <span>Join WhatsApp Community</span>
            </a>

            <a
              href={event.instagramLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-amber-600 to-rose-600 hover:opacity-95 text-white text-sm font-semibold shadow-md transition"
            >
              <Camera size={19} />
              <span>Follow on Instagram</span>
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 bg-emerald-950 text-emerald-200/80 py-7 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <img
              src="/images/logo.jpeg"
              alt="Kalyani Runverse"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <span className="font-semibold text-white">
              © 2026 Kalyani Runverse
            </span>
            <span>• Kalyani, West Bengal</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setAdminModalOpen(true);
              setAdminMsg("");
              setAdminErr("");
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-emerald-100 text-xs font-semibold transition"
          >
            {adminUnlocked ? <Unlock size={14} /> : <Lock size={14} />}
            <span>Admin Control</span>
          </button>
        </div>
      </footer>

      {/* REGISTRATION SUCCESS POP-UP MODAL */}
      {successPopup && (
        <div
          onClick={() => setSuccessPopup(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-emerald-900/10 text-center space-y-5 text-emerald-950"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Spot Confirmed
              </span>
              <h3 className="text-2xl font-extrabold">
                Successfully Registered!
              </h3>
              <p className="text-sm text-emerald-900/80">
                Welcome to Kalyani Runverse,{" "}
                <strong className="text-emerald-950">{successPopup.name}</strong>!
                Sunday subah ground par milte hain.
              </p>
            </div>

            <div className="bg-emerald-50/90 border border-emerald-200/70 rounded-2xl p-4 text-left text-xs space-y-1.5">
              <p>
                <strong>Age:</strong> {successPopup.age} yrs
              </p>
              <p>
                <strong>Coming From:</strong> {successPopup.comingFrom}
              </p>
              <p>
                <strong>Group:</strong> {successPopup.category}
              </p>
              <p>
                <strong>Session:</strong> {event.runDate} • {event.reportingTime}
              </p>
              <p>
                <strong>Spot:</strong> {event.location}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={event.whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition"
              >
                <MessageCircle size={16} />
                <span>Join WhatsApp Group</span>
              </a>
              <button
                type="button"
                onClick={() => setSuccessPopup(null)}
                className="py-3 px-5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-950 text-xs font-bold transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN IMAGE LIGHTBOX MODAL */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-emerald-950 rounded-2xl overflow-hidden shadow-2xl border border-white/15"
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
              <span className="text-[11px] text-emerald-300 shrink-0">
                Kalyani Runverse
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN CONTROL MODAL */}
      {adminModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-8 shadow-2xl space-y-6 text-emerald-950">
            <div className="flex items-center justify-between gap-3 border-b border-emerald-900/10 pb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="text-emerald-700 shrink-0" size={24} />
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-extrabold truncate">
                    Kalyani Runverse — Admin Portal
                  </h3>
                  <p className="text-xs text-emerald-800/75 truncate">
                    Settings, photo upload/delete & runners Excel/PDF export.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="p-2 rounded-full hover:bg-emerald-100 shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {!adminUnlocked ? (
              <form onSubmit={handleAdminLogin} className="space-y-4 max-w-sm">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Admin PIN
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPinInput}
                    onChange={(e) => setAdminPinInput(e.target.value)}
                    placeholder="Enter Admin PIN"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-900/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                    Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPasswordInput}
                    onChange={(e) => setAdminPasswordInput(e.target.value)}
                    placeholder="Enter Admin Password"
                    className="w-full px-4 py-3 rounded-xl border border-emerald-900/20 text-sm"
                  />
                </div>
                {adminErr && (
                  <p className="text-xs text-red-600 font-semibold">
                    {adminErr}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold"
                >
                  {adminBusy ? "Verifying..." : "Unlock Admin Portal"}
                </button>
              </form>
            ) : (
              <div className="space-y-8">
                <div className="flex items-center justify-between bg-emerald-50 px-4 py-2.5 rounded-xl text-xs">
                  <span className="font-semibold text-emerald-900">
                    Admin Session Active
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminToken("");
                      setAdminMsg("");
                      setAdminErr("");
                    }}
                    className="text-red-600 font-bold hover:underline"
                  >
                    Lock / Logout
                  </button>
                </div>

                {adminMsg && (
                  <div className="p-3 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-semibold">
                    {adminMsg}
                  </div>
                )}
                {adminErr && (
                  <div className="p-3 rounded-xl bg-red-100 text-red-800 text-xs font-semibold">
                    {adminErr}
                  </div>
                )}

                {/* 1. Update Sunday Run & Registration Mode */}
                <form onSubmit={handleSaveEvent} className="space-y-4">
                  <h4 className="font-bold text-base border-b pb-1">
                    1. Sunday Run & Registration Settings
                  </h4>

                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Event Title
                      </label>
                      <input
                        type="text"
                        value={editEvent.title}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, title: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Run Theme / Tagline
                      </label>
                      <input
                        type="text"
                        value={editEvent.theme}
                        onChange={(e) =>
                          setEditEvent({ ...editEvent, theme: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Date (e.g., 2026-12-13 or Sunday, 13 Dec)
                      </label>
                      <input
                        type="text"
                        value={editEvent.runDate}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            runDate: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Reporting Time
                      </label>
                      <input
                        type="text"
                        value={editEvent.reportingTime}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            reportingTime: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold mb-1">
                        Ground / Meeting Location
                      </label>
                      <input
                        type="text"
                        value={editEvent.location}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            location: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Free Drinks / Perks Note
                      </label>
                      <input
                        type="text"
                        value={editEvent.perksNote}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            perksNote: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Fun Tasks & Winner Gifts Note
                      </label>
                      <input
                        type="text"
                        value={editEvent.tasksNote}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            tasksNote: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Registration Mode
                      </label>
                      <select
                        value={editEvent.registrationMode}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            registrationMode:
                              e.target.value === "paid" ? "paid" : "free",
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      >
                        <option value="free">Free (Growth Mode)</option>
                        <option value="paid">Paid Entry</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Entry Fee (₹) — agar Paid hai toh
                      </label>
                      <input
                        type="number"
                        value={editEvent.entryFee}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            entryFee: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold mb-1">
                        Registration / Payment Note
                      </label>
                      <input
                        type="text"
                        value={editEvent.paymentNote}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            paymentNote: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        WhatsApp Community Link
                      </label>
                      <input
                        type="url"
                        value={editEvent.whatsappLink}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            whatsappLink: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        Instagram Link
                      </label>
                      <input
                        type="url"
                        value={editEvent.instagramLink}
                        onChange={(e) =>
                          setEditEvent({
                            ...editEvent,
                            instagramLink: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-emerald-900/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={adminBusy}
                    className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-bold"
                  >
                    {adminBusy ? "Saving..." : "Save Sunday Run Changes"}
                  </button>
                </form>

                {/* 2. Direct Photo Upload & Delete */}
                <div className="space-y-4">
                  <h4 className="font-bold text-base border-b pb-1 flex items-center gap-2">
                    <ImageIcon size={18} />
                    <span>2. Upload & Delete Gallery Photos</span>
                  </h4>

                  <form
                    onSubmit={handleUploadGallery}
                    className="space-y-3 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-900/10"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-emerald-800/30 hover:bg-emerald-100 text-emerald-950 text-xs font-bold shadow-sm transition">
                        <Upload size={16} className="text-emerald-700" />
                        <span>
                          {selectedFileName
                            ? `Selected: ${selectedFileName}`
                            : "Choose Photo From Device"}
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
                        placeholder="Photo Caption (e.g., Sunday #1 Riverfront Squad)"
                        className="flex-1 min-w-50 px-3.5 py-2.5 rounded-xl bg-white border border-emerald-900/20 text-xs"
                      />

                      <button
                        type="submit"
                        disabled={adminBusy || !selectedImageData}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
                      >
                        <Upload size={15} />
                        <span>{adminBusy ? "Uploading..." : "Upload Photo"}</span>
                      </button>
                    </div>

                    {selectedImageData && (
                      <div className="flex items-center gap-3 pt-1">
                        <img
                          src={selectedImageData}
                          alt="Preview"
                          className="w-16 h-16 rounded-lg object-cover border border-emerald-900/20"
                        />
                        <span className="text-xs text-emerald-800">
                          Ready to upload! Caption likh kar <strong>Upload Photo</strong> dabao.
                        </span>
                      </div>
                    )}
                  </form>

                  {/* Existing Uploaded Photos with Delete Button */}
                  {gallery.length > 0 ? (
                    <div className="grid sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                      {gallery.map((g) => (
                        <div
                          key={g._id}
                          className="flex items-center justify-between gap-3 bg-emerald-50 p-2.5 rounded-xl border border-emerald-900/10"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={g.imageUrl}
                              alt={g.caption}
                              className="w-12 h-12 rounded-lg object-cover shrink-0"
                            />
                            <span className="text-xs font-semibold truncate">
                              {g.caption}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteGallery(g._id)}
                            disabled={adminBusy}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold shrink-0"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-800/70">
                      Abhi koi custom photo upload nahi hui hai.
                    </p>
                  )}
                </div>

                {/* 3. Registered Runners Table + Excel & PDF Export */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
                    <h4 className="font-bold text-base">
                      3. Registered Runners ({registrations.length})
                    </h4>

                    {registrations.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDownloadExcel}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition"
                        >
                          <FileSpreadsheet size={15} />
                          <span>Download Excel</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadPDF}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"
                        >
                          <FileText size={15} />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {registrations.length === 0 ? (
                    <p className="text-xs text-emerald-800/70">
                      Abhi tak koi registration nahi aaya hai.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-emerald-900/15 max-h-72 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-emerald-900 text-white sticky top-0">
                          <tr>
                            <th className="py-2.5 px-3">#</th>
                            <th className="py-2.5 px-3">Full Name</th>
                            <th className="py-2.5 px-3">WhatsApp</th>
                            <th className="py-2.5 px-3">Age</th>
                            <th className="py-2.5 px-3">Coming From</th>
                            <th className="py-2.5 px-3">Group / Pace</th>
                            <th className="py-2.5 px-3">Email</th>
                            <th className="py-2.5 px-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-900/10 bg-white">
                          {registrations.map((r, index) => (
                            <tr
                              key={r._id}
                              className="hover:bg-emerald-50/80 transition"
                            >
                              <td className="py-2.5 px-3 font-semibold text-emerald-800">
                                {index + 1}
                              </td>
                              <td className="py-2.5 px-3 font-bold text-emerald-950 whitespace-nowrap">
                                {r.name}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                {r.phone}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                {r.age || "-"}
                              </td>
                              <td className="py-2.5 px-3">
                                {r.comingFrom || "-"}
                              </td>
                              <td className="py-2.5 px-3 text-emerald-800 font-medium">
                                {r.category}
                              </td>
                              <td className="py-2.5 px-3 text-emerald-700">
                                {r.email || "-"}
                              </td>
                              <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRegistration(r._id)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700 font-bold"
                                  title="Remove Runner"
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