"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Provider = {
  id: number;
  name: string;
  email: string;
  category: string;
  phone: string;
  city: string;
  experience_years: number;
  available: boolean;
};

export default function ProviderProfilePage() {
  const [provider, setProvider] = useState<Provider | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.replace("/login");
      return;
    }

    const user = JSON.parse(stored);
    if (user.role !== "provider") {
      router.replace("/");
      return;
    }

    fetch(`/api/providers/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.id) {
          setProvider(data);
        } else {
          router.replace("/not-found");
        }
      });
  }, [router]);

  if (!provider) return <p className="p-6">Loading...</p>;

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Provider Profile</h1>
      <p><strong>Name:</strong> {provider.name}</p>
      <p><strong>Email:</strong> {provider.email}</p>
      <p><strong>Category:</strong> {provider.category}</p>
      <p><strong>Phone:</strong> {provider.phone}</p>
      <p><strong>City:</strong> {provider.city}</p>
      <p><strong>Experience:</strong> {provider.experience_years} years</p>
      <p><strong>Availability:</strong> {provider.available ? "Available" : "Unavailable"}</p>
    </main>
  );
}