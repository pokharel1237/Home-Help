import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

// GET /api/public-key?userId=123
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId" }, { status: 400 });
  }

  try {
    const result = await client.query(
      "SELECT public_key FROM public_keys WHERE user_id = $1",
      [Number(userId)]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Public key not found" }, { status: 404 });
    }

    return NextResponse.json({ publicKey: result.rows[0].public_key });
  } catch (err) {
    console.error(" Error fetching public key:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
