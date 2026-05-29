"use client";

import { useState, useEffect } from "react";

type DayAvailability = {
  date: string;
  start_time: string;
  end_time: string;
};

export default function ProviderAvailabilityPage() {
  const [availabilities, setAvailabilities] = useState<DayAvailability[]>([]);
  const [providerId, setProviderId] = useState<number | null>(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user?.role === "provider") {
      setProviderId(user.id);
    }
  }, []);

  const handleAddAvailability = () => {
    setAvailabilities([
      ...availabilities,
      { date: "", start_time: "09:00", end_time: "17:00" },
    ]);
  };

  const handleChange = (
    index: number,
    field: keyof DayAvailability,
    value: string
  ) => {
    const updated = [...availabilities];
    updated[index][field] = value;
    setAvailabilities(updated);
  };

  const handleSubmit = async () => {
  if (!providerId) return;

  const slots = availabilities.map((a) => ({
    date: a.date,
    start: a.start_time,
    end: a.end_time,
  }));

  const res = await fetch("/api/availability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider_id: providerId,
      slots,
    }),
  });

  if (!res.ok) {
  
    alert("Failed to save availability.");
  }
};

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold mb-4">Set Your Availability</h1>

      {availabilities.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-4">
          <input
            type="date"
            value={entry.date}
            onChange={(e) => handleChange(idx, "date", e.target.value)}
            className="border p-2 rounded"
          />
          <input
            type="time"
            value={entry.start_time}
            onChange={(e) => handleChange(idx, "start_time", e.target.value)}
            className="border p-2 rounded"
          />
          <input
            type="time"
            value={entry.end_time}
            onChange={(e) => handleChange(idx, "end_time", e.target.value)}
            className="border p-2 rounded"
          />
        </div>
      ))}

      <button
        onClick={handleAddAvailability}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        + Add Day
      </button>

      <button
        onClick={handleSubmit}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Save Availability
      </button>
    </main>
  );
}