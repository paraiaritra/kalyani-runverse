import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { EventConfig, Registration } from "@/models/Runverse";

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

    if (!name || !phone || !age || !comingFrom) {
      return NextResponse.json(
        { error: "Name, WhatsApp number, Age aur Place sab mandatory hain." },
        { status: 400 }
      );
    }

    const event = await EventConfig.findOne().lean();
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