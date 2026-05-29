"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Provider = {
  id: number;
  name: string;
  category: string;
  city: string;
  phone: string;
  avg_rating?: number | null;
  rating_count?: number;
  available?: boolean;
  experience_years?: number;
  distance_km?: number;
};

export default function ProviderCard({ provider }: { provider: Provider }) {
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUserRole(parsed.role);
    }
  }, []);

  return (
    <div className="border rounded p-4 shadow space-y-2 bg-white">
      <h2 className="text-xl font-bold">{provider.name}</h2>
      <p>Category: {provider.category}</p>
      <p>City: {provider.city}</p>
      <p>Phone: {provider.phone}</p>
      <p>Experience: {provider.experience_years || 0} years</p>
      <p>Status: {provider.available ? " Available" : " Unavailable"}</p>
      <p>
        Rating: {provider.avg_rating?.toFixed(1) || "N/A"}{" "}
        ({provider.rating_count || 0} ratings)
      </p>
      {provider.distance_km !== undefined && (
        <p> {provider.distance_km.toFixed(2)} km away</p>
      )}

      <div className="flex gap-2 pt-2">
        <Link
          href={`/book/${provider.id}`}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Book Now
        </Link>

        {userRole === "customer" && (
          <Link
            href={`/chat/${provider.id}`}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Chat
          </Link>
        )}
      </div>
    </div>
  );
}