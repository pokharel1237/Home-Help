// src/app/api/bookings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const customerId = url.searchParams.get("customerId");
  const providerId = url.searchParams.get("providerId");

  try {
    if (customerId) {
      const res = await client.query(
        `SELECT id, provider_id, customer_name, phone, description, preferred_date, status, requested_at 
         FROM service_requests 
         WHERE customer_id = $1 ORDER BY id DESC`,
        [customerId]
      );
      return NextResponse.json(res.rows);
    }

    if (providerId) {
      const catRes = await client.query(
        "SELECT category FROM providers WHERE id = $1",
        [providerId]
      );
      const category = catRes.rows[0]?.category;

      if (!category) {
        return NextResponse.json({ error: "Category not found for provider" }, { status: 404 });
      }

      const res = await client.query(
        `SELECT id, customer_name, phone, description, preferred_date, status, requested_at 
         FROM service_requests 
         WHERE provider_id = $1 AND category = $2 
         ORDER BY id DESC`,
        [providerId, category]
      );
      return NextResponse.json(res.rows);
    }

    return NextResponse.json({ error: "Missing providerId or customerId" }, { status: 400 });
  } catch (err) {
    console.error("Bookings fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      provider_id,
      customer_id,
      customer_name,
      phone,
      description,
      preferred_date,
      start_time,
      end_time,
    } = body;

    // Basic validation
    if (!provider_id || !customer_id || !customer_name || !preferred_date || !start_time || !end_time) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Get category from provider
    const catRes = await client.query(
      "SELECT category FROM providers WHERE id = $1",
      [provider_id]
    );
    const category = catRes.rows[0]?.category;

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    // Insert booking with times
    await client.query(
  `INSERT INTO service_requests 
   (provider_id, customer_id, customer_name, phone, description, preferred_date, start_time, end_time, status, requested_at, category) 
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', NOW(), $9)`,
  [
    provider_id,
    customer_id,
    customer_name,
    phone,
    description,
    preferred_date,
    start_time,
    end_time,
    category
  ]
);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Booking insert error:", err);
    return NextResponse.json({ error: "Booking failed" }, { status: 500 });
  }
}