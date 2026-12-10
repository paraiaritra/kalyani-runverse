import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import {
  EventConfig,
  GalleryItem,
  Registration,
  WaitlistEntry,
  DEFAULT_PACE_OPTIONS,
} from "@/models/Runverse";

function getAdminSecret() {
  const pin = process.env.ADMIN_PIN || "1234";
  const pass = process.env.ADMIN_PASSWORD || "RunverseAdmin@2026";
  return `${pin}:${pass}`;
}

function createSessionToken() {
  const secret = getAdminSecret();
  return crypto
    .createHmac("sha256", secret)
    .update("kalyani-runverse-admin")
    .digest("hex");
}

function isTokenValid(token: unknown) {
  if (typeof token !== "string" || !token) return false;
  const expected = createSessionToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { action, token } = body;

    if (action === "login") {
      const pin = String(body.pin || "").trim();
      const password = String(body.password || "").trim();
      const expectedPin = process.env.ADMIN_PIN || "1234";
      const expectedPass = process.env.ADMIN_PASSWORD || "RunverseAdmin@2026";

      if (pin !== expectedPin || password !== expectedPass) {
        return NextResponse.json(
          { error: "Invalid Admin PIN or Password." },
          { status: 401 }
        );
      }

      return NextResponse.json({
        ok: true,
        token: createSessionToken(),
        message: "Admin portal unlocked securely.",
      });
    }

    if (!isTokenValid(token)) {
      return NextResponse.json(
        { error: "Unauthorized session. Please login again." },
        { status: 401 }
      );
    }

    if (action === "updateEvent") {
      const eventData = body.eventData || {};
      const parsedPace = Array.isArray(eventData.paceOptions)
        ? eventData.paceOptions.map((o: unknown) => String(o).trim()).filter(Boolean)
        : DEFAULT_PACE_OPTIONS;

      const overrideVal =
        eventData.scheduleOverride === "open" ||
        eventData.scheduleOverride === "closed"
          ? eventData.scheduleOverride
          : "auto";

      const updated = await EventConfig.findOneAndUpdate(
        {},
        {
          title: String(eventData.title || "Kalyani Sunday Run").trim(),
          theme: String(eventData.theme || "").trim(),
          runDate: String(eventData.runDate || "").trim(),
          reportingTime: String(eventData.reportingTime || "").trim(),
          location: String(eventData.location || "").trim(),
          perksNote: String(eventData.perksNote || "").trim(),
          tasksNote: String(eventData.tasksNote || "").trim(),
          paceOptions: parsedPace.length > 0 ? parsedPace : DEFAULT_PACE_OPTIONS,
          registrationMode:
            eventData.registrationMode === "paid" ? "paid" : "free",
          entryFee: Number(eventData.entryFee) || 0,
          paymentNote: String(eventData.paymentNote || "").trim(),
          whatsappLink: String(eventData.whatsappLink || "").trim(),
          instagramLink: String(eventData.instagramLink || "").trim(),
          facebookLink: String(eventData.facebookLink || "").trim(),
          closeDay:
            typeof eventData.closeDay === "number" ? eventData.closeDay : 6,
          closeTime: String(eventData.closeTime || "19:00").trim(),
          reopenDay:
            typeof eventData.reopenDay === "number" ? eventData.reopenDay : 0,
          reopenTime: String(eventData.reopenTime || "14:00").trim(),
          scheduleOverride: overrideVal,
          contactEmail: String(
            eventData.contactEmail || "kalyanirenvse@gmail.com"
          ).trim(),
        },
        { new: true, upsert: true }
      );

      return NextResponse.json({
        ok: true,
        event: updated,
        message: "Sunday Run & schedule settings saved to MongoDB.",
      });
    }

    if (action === "toggleAttendance") {
      const id = String(body.id || "").trim();
      if (!id) {
        return NextResponse.json(
          { error: "Missing registration ID." },
          { status: 400 }
        );
      }
      const existing = await Registration.findById(id).lean();
      if (!existing) {
        return NextResponse.json(
          { error: "Runner not found." },
          { status: 404 }
        );
      }
      const nextPresent = !Boolean(existing.present);
      await Registration.findByIdAndUpdate(id, { present: nextPresent });
      return NextResponse.json({
        ok: true,
        present: nextPresent,
        message: nextPresent ? "Marked Present." : "Marked Absent.",
      });
    }

    if (action === "uploadGallery") {
      const imageData = String(body.imageData || "").trim();
      const caption = String(body.caption || "Kalyani Runverse Moment").trim();

      if (!imageData.startsWith("data:image/")) {
        return NextResponse.json(
          { error: "Please select a valid image file to upload." },
          { status: 400 }
        );
      }

      if (imageData.length > 750_000) {
        return NextResponse.json(
          { error: "Compressed image is still too large. Pick a smaller photo." },
          { status: 400 }
        );
      }

      const item = await GalleryItem.create({
        imageUrl: imageData,
        caption,
      });

      return NextResponse.json(
        {
          ok: true,
          item,
          message: "Photo uploaded to gallery.",
        },
        { status: 201 }
      );
    }

    if (action === "deleteGallery") {
      const id = String(body.id || "").trim();
      if (!id) {
        return NextResponse.json({ error: "Missing photo ID." }, { status: 400 });
      }
      await GalleryItem.findByIdAndDelete(id);
      return NextResponse.json({
        ok: true,
        message: "Photo deleted from gallery.",
      });
    }

    if (action === "deleteRegistration") {
      const id = String(body.id || "").trim();
      if (!id) {
        return NextResponse.json(
          { error: "Missing registration ID." },
          { status: 400 }
        );
      }
      await Registration.findByIdAndDelete(id);
      return NextResponse.json({
        ok: true,
        message: "Registration removed.",
      });
    }

    if (action === "deleteWaitlist") {
      const id = String(body.id || "").trim();
      if (!id) {
        return NextResponse.json(
          { error: "Missing waitlist ID." },
          { status: 400 }
        );
      }
      await WaitlistEntry.findByIdAndDelete(id);
      return NextResponse.json({
        ok: true,
        message: "Waitlist entry removed.",
      });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("POST /api/admin error:", error);
    return NextResponse.json(
      { error: "Admin server error occurred." },
      { status: 500 }
    );
  }
}