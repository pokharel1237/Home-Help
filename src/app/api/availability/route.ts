// src/app/api/availability/route.ts
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

// ✅ GET: Fetch availability for a provider (by date)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const providerId = searchParams.get("providerId");

  if (!providerId) {
    return NextResponse.json({ error: "Missing providerId" }, { status: 400 });
  }

  try {
    const res = await client.query(
      `SELECT date, start_time, end_time 
       FROM availability 
       WHERE provider_id = $1
       ORDER BY date ASC`,
      [providerId]
    );

    return NextResponse.json(res.rows);
  } catch (err) {
    console.error("Availability fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch availability" }, { status: 500 });
  }
}

// ✅ POST: Save/replace availability with date-based entries
export async function POST(req: NextRequest) {
  try {
    const { provider_id, slots } = await req.json();

    if (!provider_id || !Array.isArray(slots)) {
      return NextResponse.json({ error: "Invalid request data" }, { status: 400 });
    }

    // Clear previous entries for this provider
    await client.query("DELETE FROM availability WHERE provider_id = $1", [provider_id]);

    // If empty slots, just return after deletion
    if (slots.length === 0) {
      return NextResponse.json({ message: "Availability cleared" });
    }

    // Insert new availability
    const values = slots
      .map(
        (s: { date: string; start: string; end: string }) =>
          `(${provider_id}, '${s.date}', '${s.start}', '${s.end}')`
      )
      .join(",");

    await client.query(
      `INSERT INTO availability (provider_id, date, start_time, end_time)
       VALUES ${values}`
    );

    return NextResponse.json({ message: "Availability updated" });
  } catch (err) {
    console.error("Availability save error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}