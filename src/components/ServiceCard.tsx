// src\components\ServiceCard.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useChat } from "@/components/ChatContext"; //  import chat context

type Props = {
  id: number;
  name: string;
  category: string;
  description?: string;
  city: string;
  avg_rating: number;
  rating_count: number;
  experience_years: number;
  available: boolean;
};

type User = {
  id: number;
  role: "customer" | "provider" | "admin";
};

export default function ServiceCard({
  id,
  name,
  category,
  description,
  city,
  avg_rating,
  rating_count,
  experience_years,
  available,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const { openChat } = useChat(); //  use chat context function

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleChat = () => {
    if (user?.role === "customer") {
      openChat(id, name); // pass provider id and name
    }
  };

  return (
    <div className="border p-4 rounded shadow-sm hover:shadow-md transition">
      <h2 className="text-lg font-semibold mb-1">{name}</h2>
      <p className="text-sm text-gray-600 mb-1">
        {category} <br /> {city}
      </p>

      {description && <p className="text-sm mb-1">{description}</p>}

      <p className="text-yellow-600 text-sm font-medium mb-1">
         {avg_rating.toFixed(1)} ({rating_count} rating{rating_count !== 1 ? "s" : ""})
      </p>

      <p className="text-sm mb-1">Experience: {experience_years} years</p>
      <p className={`text-sm mb-2 ${available ? "text-green-600" : "text-red-600"}`}>
        {available ? "Available" : "Unavailable"}
      </p>

      {/* Chat button only for customers */}
      {mounted && user?.role === "customer" && (
        <button
          onClick={handleChat}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mr-2 text-sm"
        >
          Chat
        </button>
      )}

      <Link href={`/book/${id}`}>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          disabled={!available}
        >
          Book Now
        </button>
      </Link>
    </div>
  );
}
