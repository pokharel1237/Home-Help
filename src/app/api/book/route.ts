import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const provider_id = parseInt(formData.get("provider_id") as string);
    const customer_id = parseInt(formData.get("customer_id") as string);
    const customer_name = formData.get("customer_name") as string;
    const phone = formData.get("customer_phone") as string;
    const description = formData.get("details") as string;
    const preferred_date = formData.get("preferred_date") as string;

    if (
      !provider_id ||
      !customer_id ||
      !customer_name ||
      !phone ||
      !description ||
      !preferred_date
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 🔍 Check for existing booking for same provider, same time, that isn't rejected or completed
    const conflictCheck = await client.query(
      `SELECT id FROM service_requests
       WHERE provider_id = $1
         AND preferred_date = $2
         AND status NOT IN ('rejected', 'completed')`,
      [provider_id, preferred_date]
    );

    if (conflictCheck.rows.length > 0) {
      return NextResponse.json({ error: "This time slot is already booked." }, { status: 409 });
    }

    // 🔍 Get provider's category
    const providerRes = await client.query(
      "SELECT category FROM providers WHERE id = $1",
      [provider_id]
    );
    const category = providerRes.rows[0]?.category;

    if (!category) {
      return NextResponse.json({ error: "Invalid provider category" }, { status: 400 });
    }

    await client.query(
      `INSERT INTO service_requests 
        (provider_id, customer_id, customer_name, phone, description, preferred_date, category, requested_at, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), 'pending')`,
      [provider_id, customer_id, customer_name, phone, description, preferred_date, category]
    );

    return NextResponse.redirect(new URL("/dashboard/customer", req.url));
  } catch (err) {
    console.error("Booking error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}