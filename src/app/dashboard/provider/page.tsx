"use client";

import { useEffect, useState } from "react";
import ChatBox from "@/components/ChatBox";

type Booking = {
  id: number;
  customer_name: string;
  phone: string;
  description: string;
  preferred_date: string;
  status: string;
};

export default function ProviderDashboard() {
  const [providerId, setProviderId] = useState<number | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const user = stored ? JSON.parse(stored) : null;
    if (user?.id && user.role === "provider") {
      setProviderId(user.id);
    }
  }, []);

  useEffect(() => {
  const fetchBookings = async () => {
    if (!providerId) return;
    try {
      const res = await fetch(`/api/bookings?providerId=${providerId}`);
      const data = await res.json();

      if (Array.isArray(data)) {
        setBookings(data);
      } else {
        console.error("Unexpected response:", data);
        setBookings([]); // Fallback to empty array
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  };

  fetchBookings();
}, [providerId]);

  const handleStatusUpdate = async (id: number, status: "accepted" | "rejected") => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status } : b))
        );
      }
    } catch (err) {
      console.error("Failed to update booking status:", err);
    }
  };

  const incoming = bookings.filter((b) => b.status === "pending");
  const handled = bookings.filter((b) => b.status === "accepted" || b.status === "rejected");

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Provider Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Incoming Requests */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Incoming Service Requests</h2>
          {incoming.length === 0 ? (
            <p className="text-gray-500">No incoming requests.</p>
          ) : (
            <ul className="space-y-4">
              {incoming.map((b) => (
                <li key={b.id} className="border p-4 rounded shadow">
                  <p><strong>Customer:</strong> {b.customer_name}</p>
                  <p><strong>Phone:</strong> {b.phone}</p>
                  <p><strong>Description:</strong> {b.description}</p>
                  <p><strong>Date:</strong> {new Date(b.preferred_date).toLocaleString()}</p>
                  <div className="mt-3 space-x-2">
                    <button
                      onClick={() => handleStatusUpdate(b.id, "accepted")}
                      className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(b.id, "rejected")}
                      className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Handled Requests */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Handled Requests</h2>
          {handled.length === 0 ? (
            <p className="text-gray-500">No accepted or rejected bookings yet.</p>
          ) : (
            <ul className="space-y-4">
              {handled.map((b) => (
                <li key={b.id} className="border p-4 rounded shadow">
                  <p><strong>Customer:</strong> {b.customer_name}</p>
                  <p><strong>Phone:</strong> {b.phone}</p>
                  <p><strong>Description:</strong> {b.description}</p>
                  <p><strong>Date:</strong> {new Date(b.preferred_date).toLocaleString()}</p>
                  <p>
                    <strong>Status:</strong>{" "}
                    <span
                      className={
                        b.status === "accepted"
                          ? "text-green-600 font-medium"
                          : "text-red-600 font-medium"
                      }
                    >
                      {b.status}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <div>
      {providerId && <ChatBox userId={providerId} />}
      </div>
    </main>
  );
}