"use client";

import { useEffect, useState } from "react";
import ServiceCard from "@/components/ServiceCard";

type Provider = {
  id: number;
  name: string;
  category: string;
  city: string;
  phone: string;
  avg_rating: number;
  rating_count: number;
  available: boolean;
  distance: number;
  experience_years?: number;
  description?: string;
};

export default function SearchPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query") || "";
    const stored = localStorage.getItem("user");
    const user = stored ? JSON.parse(stored) : null;

    let lat = 27.7046;
    let lon = 85.3080;
    if (user?.lat && user?.lon) {
      lat = user.lat;
      lon = user.lon;
    }

    const fetchProviders = async () => {
      try {
        const res = await fetch(`/api/providers?query=${query}&lat=${lat}&lon=${lon}`);
        const data = await res.json();
        setProviders(data);
      } catch (err) {
        console.error("Failed to fetch providers:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, []);

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Search Results</h1>

      {loading ? (
        <p>Loading...</p>
      ) : providers.length === 0 ? (
        <p>No matching providers found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {providers.map((p) => (
            <ServiceCard
              key={p.id}
              id={p.id}
              name={p.name}
              category={p.category}
              city={p.city}
              description={p.description || ""}
              avg_rating={p.avg_rating}
              rating_count={p.rating_count}
              experience_years={p.experience_years || 0}
              available={p.available}
            />
          ))}
        </div>
      )}
    </main>
  );
}