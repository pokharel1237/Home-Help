// /app/api/chats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db"; // Update based on your db config

export async function GET(req: NextRequest) {
  const userId = parseInt(req.nextUrl.searchParams.get("userId") || "");
  if (!userId) return NextResponse.json([], { status: 400 });

  const result = await client.query(
    `
    SELECT DISTINCT 
      CASE 
        WHEN sender_id = $1 THEN receiver_id 
        ELSE sender_id 
      END AS peer_id
    FROM messages
    WHERE sender_id = $1 OR receiver_id = $1
    `,
    [userId]
  );

  const peerIds = result.rows.map(r => r.peer_id);
  if (peerIds.length === 0) return NextResponse.json([]);

  const names = await client.query(
    `SELECT id, name FROM users WHERE id = ANY($1::int[])`,
    [peerIds]
  );

  return NextResponse.json(names.rows);
}
