"use client";

import { useEffect } from "react";

type Provider = {
  id: number;
};

export default function BookingForm({ provider }: { provider: Provider }) {
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const user = JSON.parse(stored);
        if (user.role === "customer") {
          const input = document.getElementById("customer_id") as HTMLInputElement | null;
          if (input) {
            input.value = user.id.toString();
          }
        }
      } catch {
        console.error("Failed to parse user from localStorage");
      }
    }
  }, []);

  return (
    <form action="/api/book" method="POST" className="space-y-4">
      <input type="hidden" name="provider_id" value={provider.id} />
      <input type="hidden" name="customer_id" id="customer_id" value="" />

      <div>
        <label className="block font-medium">Your Name</label>
        <input
          name="customer_name"
          required
          className="w-full border rounded p-2"
          placeholder="Enter your full name"
        />
      </div>

      <div>
        <label className="block font-medium">Your Phone</label>
        <input
          name="customer_phone"
          required
          className="w-full border rounded p-2"
          placeholder="Enter your phone number"
        />
      </div>

      <div>
        <label className="block font-medium">Booking Details</label>
        <textarea
          name="details"
          required
          className="w-full border rounded p-2"
          placeholder="Describe the issue or what you need help with"
        />
      </div>
      <div>
  <label className="block font-medium">Preferred Date</label>
  <input
    type="date"
    name="preferred_date"
    required
    className="w-full border rounded p-2"
  />
</div>

      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Confirm Booking
      </button>
    </form>
  );
}