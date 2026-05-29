import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";


//  Submit rating
export async function POST(req: NextRequest) {
  try {
    const { service_request_id, provider_id, customer_id, rating, comment } = await req.json();
    const ratingNum = parseInt(rating);

    if (
      !service_request_id || !provider_id || !customer_id ||
      isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5
    ) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    await client.query(
      `INSERT INTO ratings (service_request_id, provider_id, customer_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (service_request_id) DO UPDATE
       SET rating = EXCLUDED.rating,
           comment = EXCLUDED.comment`,
      [service_request_id, provider_id, customer_id, ratingNum, comment || null]
    );

    return NextResponse.json({ message: "Rating submitted" });
  } catch (err) {
    console.error("Rating submission error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

//  Fetch ratings

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  try {
    const query = category
      ? `
        SELECT p.*, 
          COALESCE(AVG(r.rating), 0)::FLOAT AS avg_rating,
          COUNT(r.rating) AS rating_count
        FROM providers p
        LEFT JOIN ratings r ON p.id = r.provider_id
        WHERE LOWER(p.category) = LOWER($1)
        GROUP BY p.id
        ORDER BY avg_rating DESC;
      `
      : `
        SELECT p.*, 
          COALESCE(AVG(r.rating), 0)::FLOAT AS avg_rating,
          COUNT(r.rating) AS rating_count
        FROM providers p
        LEFT JOIN ratings r ON p.id = r.provider_id
        GROUP BY p.id
        ORDER BY avg_rating DESC;
      `;

    const values = category ? [category] : [];

    const res = await client.query(query, values);
    return NextResponse.json(res.rows);
  } catch (err) {
    console.error("Provider fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch providers" }, { status: 500 });
  }
}