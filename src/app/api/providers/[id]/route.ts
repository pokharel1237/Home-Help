import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  try {
    const res = await client.query("SELECT * FROM providers WHERE id = $1", [id]);
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Provider not found" }, { status: 404 });
    }
    return NextResponse.json(res.rows[0]);
  } catch (err) {
    console.error("Provider fetch error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  try {
    const { available } = await req.json();
    const res = await client.query(
      "UPDATE providers SET available = $1 WHERE id = $2 RETURNING *",
      [available, id]
    );
    return NextResponse.json(res.rows[0]);
  } catch (err) {
    console.error("Availability toggle error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}