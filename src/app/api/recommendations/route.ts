// src/app/api/recommendations/route.ts
import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";
import { getRecommendedCategory } from "@/lib/getRecommendations";
import { buildTransitionMatrix } from "@/lib/markovMatrix";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id");

  if (!userId) {
    return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
  }

  try {
    // Step 1: Fetch all completed booking history
    const result = await client.query(`
      SELECT u.id AS user_id, sr.category
      FROM users u
      JOIN service_requests sr ON sr.customer_id = u.id
      WHERE sr.status = 'completed'
    `);

    const bookingData = result.rows as { user_id: string; category: string }[];

    // Step 2: Build user-category matrix and user histories
    const matrix: Record<string, Record<string, number>> = {};
    const userHistories: Record<string, string[]> = {};

    for (const row of bookingData) {
      if (!matrix[row.user_id]) {
        matrix[row.user_id] = {};
        userHistories[row.user_id] = [];
      }

      // Matrix for cosine similarity
      matrix[row.user_id][row.category] = (matrix[row.user_id][row.category] || 0) + 1;

      // Sequential history for Markov transition matrix
      userHistories[row.user_id].push(row.category);
    }

    // Step 3: Build universal transition matrix
    const allHistories = Object.values(userHistories);
    const transitionMatrix = buildTransitionMatrix(allHistories);

    // Step 4: Get current user history
    const userHistory = userHistories[userId] || [];

    // Step 5: Get final recommended category using cosine + markov
    const recommended = getRecommendedCategory(userHistory, allHistories, transitionMatrix);

    return NextResponse.json({ recommendations: recommended });
  } catch (err) {
    console.error("Failed to generate recommendations:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}