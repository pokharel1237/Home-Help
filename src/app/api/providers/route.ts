import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";
import { levenshtein } from "@/lib/levenshtein";
import { calculateBayesianAverage } from "@/lib/bayesian";

type Provider = {
  id: number;
  name: string;
  category: string;
  city: string;
  available: boolean;
  lat: number;
  lon: number;
  rating_count: number;
  avg_rating: number;
};

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query")?.toLowerCase() || "";
  const lat = parseFloat(searchParams.get("lat") || "27.7046");
  const lon = parseFloat(searchParams.get("lon") || "85.3080");

  try {
    const result = await client.query(`
      SELECT p.*, 
        COALESCE(AVG(r.rating), 0)::FLOAT AS avg_rating,
        COUNT(r.rating) AS rating_count
      FROM providers p
      LEFT JOIN ratings r ON p.id = r.provider_id
      GROUP BY p.id
    `);
    const providers: Provider[] = result.rows;

    const globalRes = await client.query("SELECT COALESCE(AVG(rating), 0)::FLOAT AS global_avg FROM ratings");
    const globalAverage = globalRes.rows[0]?.global_avg || 0;

    const matched = providers
      .map((p) => {
        const nameScore = levenshtein(p.name.toLowerCase(), query);
        const categoryScore = levenshtein(p.category.toLowerCase(), query);
        const minScore = Math.min(nameScore, categoryScore);

        const distance = haversineDistance(lat, lon, p.lat, p.lon);
        const bayesian = calculateBayesianAverage(p.rating_count, p.avg_rating, globalAverage);

        return { ...p, distance, score: minScore, bayesian };
      })
      .filter((p) =>
        p.score <= 3 ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      )
      .sort((a, b) => {
        if (a.distance !== b.distance) return a.distance - b.distance;
        if (a.available !== b.available) return b.available ? 1 : -1;
        if (a.score !== b.score) return a.score - b.score;
        return b.bayesian - a.bayesian;
      });

    return NextResponse.json(matched);
  } catch (err) {
    console.error("Provider fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch providers" }, { status: 500 });
  }
}