import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const { status } = await req.json();

    // ✅ Accept 'completed' in the allowed statuses
    if (!["pending", "accepted", "rejected", "completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    await client.query(
      "UPDATE service_requests SET status = $1 WHERE id = $2",
      [status, id]
    );

    return NextResponse.json({ message: "Status updated" });
  } catch (err) {
    console.error("PATCH error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}