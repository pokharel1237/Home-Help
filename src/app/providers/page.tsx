"use client";

import { useEffect, useState } from "react";
import ProviderCard from "@/components/ProviderCard"; 

type Provider = {
  id: number;
  name: string;
  email: string;
  category: string;
  city: string;
  phone: string;
  avg_rating: number | null;
  rating_count: number;
  available: boolean;
  experience_years?: number;
  distance_km?: number;
};

export default function ProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const stored = localStorage.getItem("user");
        const user = stored ? JSON.parse(stored) : null;

        let lat = 27.7046;
        let lon = 85.3080;

        if (user?.lat && user?.lon) {
          lat = user.lat;
          lon = user.lon;
        }

        const res = await fetch(`/api/providers?lat=${lat}&lon=${lon}`);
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
      <h1 className="text-3xl font-bold mb-6">All Service Providers</h1>

      {loading ? (
        <p>Loading...</p>
      ) : providers.length === 0 ? (
        <p>No providers found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {providers.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      )}
    </main>
  );
}