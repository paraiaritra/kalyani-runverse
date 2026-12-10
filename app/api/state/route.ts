import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  EventConfig,
  Registration,
  GalleryItem,
  WaitlistEntry,
  DEFAULT_PACE_OPTIONS,
} from "@/models/Runverse";
import { getCycleInfo } from "@/lib/schedule";

export async function GET() {
  try {
    await connectDB();

    let event = await EventConfig.findOne().lean();
    if (!event) {
      event = (
        await EventConfig.create({
          title: "Kalyani Sunday Run",
          theme: "5K Riverfront & Fog Jog + Fun Tasks",
          runDate: "2026-12-06",
          reportingTime: "06:00 AM",
          location: "Kalyani Riverfront / Central Park Gate",
          perksNote: "Free electrolyte & hydration drinks after the run",
          tasksNote: "Mini group tasks, plank & cooldown games",
          paceOptions: DEFAULT_PACE_OPTIONS,
          registrationMode: "free",
          entryFee: 0,
          paymentNote: "Free entry for now — paid passes will be announced later",
          whatsappLink: "https://chat.whatsapp.com/",
          instagramLink: "https://www.instagram.com/",
          facebookLink: "https://www.facebook.com/",
          closeDay: 6,
          closeTime: "19:00",
          reopenDay: 0,
          reopenTime: "14:00",
          scheduleOverride: "auto",
          contactEmail: "kalyanirenvse@gmail.com",
        })
      ).toObject();
    }

    const cycle = getCycleInfo(event);

    const [gallery, rawRegistrations, waitlist] = await Promise.all([
      GalleryItem.find().sort({ createdAt: -1 }).lean(),
      Registration.find().sort({ createdAt: -1 }).lean(),
      WaitlistEntry.find().sort({ createdAt: -1 }).lean(),
    ]);

    const registrations = await Promise.all(
      rawRegistrations.map(async (r) => {
        if (r.weekKey && r.weekLabel) return r;
        const derived = getCycleInfo(
          event!,
          r.createdAt ? new Date(r.createdAt) : new Date()
        );
        await Registration.updateOne(
          { _id: r._id },
          { $set: { weekKey: derived.weekKey, weekLabel: derived.weekLabel } }
        );
        return {
          ...r,
          weekKey: derived.weekKey,
          weekLabel: derived.weekLabel,
        };
      })
    );

    return NextResponse.json({
      event,
      cycle,
      gallery,
      registrations,
      waitlist,
    });
  } catch (error) {
    console.error("GET /api/state error:", error);
    return NextResponse.json(
      { error: "Failed to load state from database" },
      { status: 500 }
    );
  }
}