import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { EventConfig, Registration, GalleryItem } from "@/models/Runverse";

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
          registrationMode: "free",
          entryFee: 0,
          paymentNote: "Free entry for now — paid passes will be announced later",
          whatsappLink: "https://chat.whatsapp.com/",
          instagramLink: "https://www.instagram.com/",
        })
      ).toObject();
    }

    const gallery = await GalleryItem.find().sort({ createdAt: -1 }).lean();
    const registrations = await Registration.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      event,
      gallery,
      registrations,
    });
  } catch (error) {
    console.error("GET /api/state error:", error);
    return NextResponse.json(
      { error: "Failed to load state from database" },
      { status: 500 }
    );
  }
}