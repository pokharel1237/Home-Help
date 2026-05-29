"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Booking = {
  id: number;
  provider_id: number;
  customer_name: string;
  phone: string;
  description: string;
  preferred_date: string;
  requested_at: string;
  status: string;
  rated?: boolean;
};

export default function CustomerDashboard() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ratingInputs, setRatingInputs] = useState<{
    [key: number]: { rating: number; comment: string };
  }>({});

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(stored);
    if (user.role !== "customer") {
      router.push("/");
      return;
    }

    const fetchBookings = async () => {
      const res = await fetch(`/api/bookings?customerId=${user.id}`);
      const data = await res.json();
      setBookings(data);
    };

    fetchBookings();
  }, [router]);

  const markCompleted = async (id: number) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });

    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "completed" } : b))
      );
    }
  };

  const handleRatingSubmit = async (
    e: React.FormEvent,
    bookingId: number,
    providerId: number
  ) => {
    e.preventDefault();
    const input = ratingInputs[bookingId];
    if (!input || !input.rating) return;

    const stored = localStorage.getItem("user");
    if (!stored) return;
    const user = JSON.parse(stored);

    const res = await fetch("/api/ratings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_request_id: bookingId,
        provider_id: providerId,
        customer_id: user.id,
        rating: input.rating,
        comment: input.comment,
      }),
    });

    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, rated: true } : b))
      );
      setRatingInputs((prev) => {
        const updated = { ...prev };
        delete updated[bookingId];
        return updated;
      });
    }
  };

  return (
    <main className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Customer Dashboard</h1>

      {bookings.length === 0 ? (
        <p>No bookings submitted yet.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="border p-4 rounded shadow">
              <p><strong>Service ID:</strong> {b.provider_id}</p>
              <p><strong>Name:</strong> {b.customer_name}</p>
              <p><strong>Phone:</strong> {b.phone}</p>
              <p><strong>Description:</strong> {b.description}</p>
              <p><strong>Date:</strong> {new Date(b.preferred_date).toLocaleString()}</p>
              <p className="text-sm text-gray-500">
                Requested at: {new Date(b.requested_at).toLocaleString()}
              </p>
              <p><strong>Status:</strong> {b.status}</p>

              {b.status === "accepted" && (
                <button
                  onClick={() => markCompleted(b.id)}
                  className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Mark as Completed
                </button>
              )}

              {b.status === "completed" && !b.rated && (
                <form
                  onSubmit={(e) => handleRatingSubmit(e, b.id, b.provider_id)}
                  className="mt-4 space-y-2"
                >
                  <label className="block font-medium">Rate this service</label>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() =>
                          setRatingInputs((prev) => ({
                            ...prev,
                            [b.id]: {
                              ...prev[b.id],
                              rating: star,
                            },
                          }))
                        }
                        className={`text-2xl ${
                          ratingInputs[b.id]?.rating >= star
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  <label className="block font-medium">Comment</label>
                  <textarea
                    className="w-full border p-2 rounded"
                    value={ratingInputs[b.id]?.comment || ""}
                    onChange={(e) =>
                      setRatingInputs((prev) => ({
                        ...prev,
                        [b.id]: {
                          ...prev[b.id],
                          comment: e.target.value,
                        },
                      }))
                    }
                  />

                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    disabled={!ratingInputs[b.id]?.rating}
                  >
                    Submit Rating
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}