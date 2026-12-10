import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { EventConfig, Registration, WaitlistEntry } from "@/models/Runverse";
import { getCycleInfo } from "@/lib/schedule";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const age = String(body.age || "").trim();
    const gender = String(body.gender || "").trim();
    const email = String(body.email || "").trim();
    const comingFrom = String(body.comingFrom || "").trim();
    const category = String(
      body.category || "All-Rounder (Walk + Jog + Tasks)"
    ).trim();
    const isWaitlist = Boolean(body.waitlist);

    if (!name || !phone || !age || !comingFrom) {
      return NextResponse.json(
        { error: "Name, WhatsApp number, Age aur Place sab mandatory hain." },
        { status: 400 }
      );
    }

    const event = await EventConfig.findOne().lean();
    const cycle = getCycleInfo(event || undefined);

    if (isWaitlist) {
      const entry = await WaitlistEntry.create({
        name,
        phone,
        age,
        gender,
        email,
        comingFrom,
        category,
        weekKey: cycle.weekKey,
        weekLabel: cycle.weekLabel,
      });

      return NextResponse.json(
        { waitlistEntry: entry, message: "Added to waiting list." },
        { status: 201 }
      );
    }

    if (!cycle.isOpen) {
      return NextResponse.json(
        {
          error:
            "Registrations are currently closed. Next cycle reopens on Sunday at 2:00 PM IST.",
        },
        { status: 403 }
      );
    }

    const mode = event?.registrationMode === "paid" ? "paid" : "free";

    const created = await Registration.create({
      name,
      phone,
      age,
      gender,
      email,
      comingFrom,
      category,
      mode,
      weekKey: cycle.weekKey,
      weekLabel: cycle.weekLabel,
      present: false,
    });

    return NextResponse.json({ registration: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/register error:", error);
    return NextResponse.json(
      { error: "Registration save nahi ho payi" },
      { status: 500 }
    );
  }
}