import mongoose, { Schema, Model } from "mongoose";

export type ScheduleOverride = "auto" | "open" | "closed";

export interface IEventConfig {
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
  facebookLink?: string;
  closeDay: number; // 6 = Saturday (JS getDay)
  closeTime: string; // "19:00" (24h IST)
  reopenDay: number; // 0 = Sunday (JS getDay)
  reopenTime: string; // "14:00" (24h IST)
  scheduleOverride: ScheduleOverride;
  contactEmail: string;
}

export interface IRegistration {
  name: string;
  phone: string;
  age: string;
  gender?: string;
  email?: string;
  comingFrom: string;
  category: string;
  mode: "free" | "paid";
  weekKey: string;
  weekLabel: string;
  present: boolean;
  createdAt: Date;
}

export interface IWaitlistEntry {
  name: string;
  phone: string;
  age: string;
  gender?: string;
  email?: string;
  comingFrom: string;
  category: string;
  weekKey: string;
  weekLabel: string;
  createdAt: Date;
}

export interface IGalleryItem {
  imageUrl: string;
  caption: string;
  createdAt: Date;
}

export const DEFAULT_PACE_OPTIONS = [
  "All-Rounder (Walk + Jog + Fun Tasks)",
  "Kids & Seniors Friendly Walk / Light Jog",
  "3K / Walk + Light Jog (First Timers)",
  "5K / Beginner Friendly Run",
  "7K+ / Regular Pace Run",
];

const EventConfigSchema = new Schema<IEventConfig>(
  {
    title: { type: String, required: true, default: "Kalyani Sunday Run" },
    theme: {
      type: String,
      required: true,
      default: "5K Riverfront & Fog Jog + Fun Tasks & Winner Gifts",
    },
    runDate: { type: String, required: true, default: "2026-12-06" },
    reportingTime: { type: String, required: true, default: "06:00 AM" },
    location: {
      type: String,
      required: true,
      default: "Kalyani Riverfront / Central Park Gate",
    },
    perksNote: {
      type: String,
      required: true,
      default: "Free electrolyte & lemon-mint hydration drinks for all runners",
    },
    tasksNote: {
      type: String,
      required: true,
      default: "Fun mini tasks & relay games — exciting gifts for task winners!",
    },
    paceOptions: {
      type: [String],
      required: true,
      default: DEFAULT_PACE_OPTIONS,
    },
    registrationMode: {
      type: String,
      enum: ["free", "paid"],
      default: "free",
    },
    entryFee: { type: Number, default: 0 },
    paymentNote: {
      type: String,
      default: "Free entry for now — paid passes will be announced later",
    },
    whatsappLink: {
      type: String,
      default: "https://chat.whatsapp.com/",
    },
    instagramLink: {
      type: String,
      default: "https://www.instagram.com/",
    },
    facebookLink: {
      type: String,
      default: "https://www.facebook.com/",
    },
    closeDay: { type: Number, default: 6 },
    closeTime: { type: String, default: "19:00" },
    reopenDay: { type: Number, default: 0 },
    reopenTime: { type: String, default: "14:00" },
    scheduleOverride: {
      type: String,
      enum: ["auto", "open", "closed"],
      default: "auto",
    },
    contactEmail: {
      type: String,
      default: "kalyanirenvse@gmail.com",
    },
  },
  { timestamps: true }
);

const RegistrationSchema = new Schema<IRegistration>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    age: { type: String, required: true, trim: true },
    gender: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    comingFrom: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      default: "All-Rounder (Walk + Jog + Fun Tasks)",
    },
    mode: { type: String, enum: ["free", "paid"], default: "free" },
    weekKey: { type: String, required: true, index: true },
    weekLabel: { type: String, required: true },
    present: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const WaitlistEntrySchema = new Schema<IWaitlistEntry>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    age: { type: String, required: true, trim: true },
    gender: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    comingFrom: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      default: "All-Rounder (Walk + Jog + Fun Tasks)",
    },
    weekKey: { type: String, required: true, index: true },
    weekLabel: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const GalleryItemSchema = new Schema<IGalleryItem>(
  {
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const EventConfig: Model<IEventConfig> =
  mongoose.models.EventConfig ||
  mongoose.model<IEventConfig>("EventConfig", EventConfigSchema);

export const Registration: Model<IRegistration> =
  mongoose.models.Registration ||
  mongoose.model<IRegistration>("Registration", RegistrationSchema);

export const WaitlistEntry: Model<IWaitlistEntry> =
  mongoose.models.WaitlistEntry ||
  mongoose.model<IWaitlistEntry>("WaitlistEntry", WaitlistEntrySchema);

export const GalleryItem: Model<IGalleryItem> =
  mongoose.models.GalleryItem ||
  mongoose.model<IGalleryItem>("GalleryItem", GalleryItemSchema);