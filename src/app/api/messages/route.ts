// app/api/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";


// Message row type
type MessageRow = {
  id: number;
  sender_id: number;
  receiver_id: number;
  sender_name: string;
  content: string;
  encrypted_aes_key: string;
  iv: string;
  encrypted: boolean;
  sent_at: string;
};

// ✅ GET: Fetch and decrypt messages
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const customerId = searchParams.get("customer_id");
  const providerId = searchParams.get("provider_id");

  if (!customerId || !providerId) {
    return NextResponse.json({ error: "Missing customer_id or provider_id" }, { status: 400 });
  }

  try {
    const res = await client.query(
      `
      SELECT
        m.id,
        m.sender_id,
        m.receiver_id,
        u.name AS sender_name,
        m.content,
        m.sent_at
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE (
        (m.sender_id = $1 AND m.receiver_id = $2)
        OR
        (m.sender_id = $2 AND m.receiver_id = $1)
      )
      ORDER BY m.sent_at ASC
      `,
      [customerId, providerId]
    );

    return NextResponse.json(res.rows);
  } catch (err) {
    console.error("❌ Failed to fetch messages:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


// ✅ POST: Save encrypted or plain message and return sender name
export async function POST(req: NextRequest) {
  try {
    const { sender_id, receiver_id, message } = await req.json();

    if (!sender_id || !receiver_id || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const insertResult = await client.query(
      `INSERT INTO messages (sender_id, receiver_id, content, encrypted, sent_at)
       VALUES ($1, $2, $3, false, NOW())
       RETURNING id, sender_id, receiver_id, content, sent_at`,
      [sender_id, receiver_id, message]
    );

    const senderRes = await client.query(
      `SELECT name FROM users WHERE id = $1`,
      [sender_id]
    );

    return NextResponse.json({
      message: {
        ...insertResult.rows[0],
        sender_name: senderRes.rows[0]?.name || "Unknown",
      },
    }, { status: 201 });

  } catch (err) {
    console.error("Message send error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
