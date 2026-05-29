'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Provider = {
  id: number;
  name: string;
  category: string;
};

type AvailabilitySlot = {
  date: string;
  start_time: string;
  end_time: string;
};

type Customer = {
  id: number;
  name: string;
  phone?: string;
  role: string;
};

export default function BookPage() {
  const { id } = useParams(); // provider ID
  const router = useRouter();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);

  const [selectedDate, setSelectedDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');

  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setCustomer(parsed);
      if (parsed.phone) {
        setPhone(parsed.phone);
      }
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [res1, res2] = await Promise.all([
          fetch(`/api/providers/${id}`),
          fetch(`/api/availability?providerId=${id}`),
        ]);

        const data1: Provider = await res1.json();
        const data2: AvailabilitySlot[] = await res2.json();

        setProvider(data1);
        setAvailability(data2);

        const uniqueDates = Array.from(new Set(data2.map((slot) => slot.date)));
        setAvailableDates(uniqueDates);
      } catch (err) {
        console.error('Failed to load data', err);
      }
    };

    fetchData();
  }, [id]);

  const handleBook = async () => {
    if (
      !selectedDate ||
      !startTime ||
      !endTime ||
      !description.trim() ||
      !phone ||
      !customer?.id
    ) {
      alert('Please fill in all fields ');
      return;
    }

    const phoneRegex = /^[0-9]{7,10}$/;
    if (!phoneRegex.test(phone.trim())) {
      alert('Please enter a valid phone number.');
      return;
    }

    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider_id: provider?.id,
        customer_id: customer.id,
        customer_name: customer.name,
        phone: phone.trim(),
        description: description.trim(),
        preferred_date: selectedDate,
        start_time: startTime,
        end_time: endTime,
      }),
    });

    const result = await res.json();

    if (res.ok) {
      router.push('/dashboard/customer');
    } else {
      alert(result?.error || 'Booking failed. Please try again.');
    }
  };

  return (
    <main className="max-w-xl mx-auto px-6 py-8 space-y-6">
      <h1 className="text-2xl font-bold mb-4">Book a Time Slot</h1>

      {provider && (
        <div className="space-y-2">
          <p><strong>Provider:</strong> {provider.name}</p>
          <p><strong>Category:</strong> {provider.category}</p>
        </div>
      )}

      <div className="flex flex-col gap-4 mt-4">
        <label className="flex flex-col">
          Select Available Date:
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="">-- Select a Date --</option>
            {availableDates.map((date) => (
              <option key={date} value={date}>{date}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col">
          Start Time:
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="border p-2 rounded"
          />
        </label>

        <label className="flex flex-col">
          End Time:
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="border p-2 rounded"
          />
        </label>

        <label className="flex flex-col">
          Phone Number:
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            className="border p-2 rounded"
            required
          />
        </label>

        <label className="flex flex-col">
          Service Description:
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="E.g., Fix leaking pipe"
            className="border p-2 rounded"
            required
          />
        </label>

        <button
          onClick={handleBook}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Book
        </button>
      </div>
    </main>
  );
}