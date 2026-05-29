"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const DEFAULT_LAT = 27.7046;
const DEFAULT_LON = 85.3080;

export default function JoinPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    category: "",
    city: "",
    phone: "",
    experience_years: 0,
    available: true,
    role: "provider",
    lat: DEFAULT_LAT,
    lon: DEFAULT_LON,
  });

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData((prev) => ({
            ...prev,
            lat: latitude,
            lon: longitude,
          }));
        },
        () => {
          // Use default location
        }
      );
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
const target = e.target as HTMLInputElement;
const { name, value, type, checked } = target;    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (res.ok) {
  localStorage.setItem("user", JSON.stringify(data.user));
  window.location.href = "/dashboard/provider"; // ← this triggers full reload
} else {
      alert(data.error || "Signup failed");
    }
  };

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Join as Provider</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Name" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="email" type="email" placeholder="Email" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="phone" placeholder="Phone Number" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="city" placeholder="City" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="experience_years" type="number" placeholder="Experience (years)" onChange={handleChange} required className="w-full border p-2 rounded" />
        <select name="category" onChange={handleChange} required className="w-full border p-2 rounded">
          <option value="">Select Category</option>
          <option value="Handyman">Handyman</option>
          <option value="Repair">Repair</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Electrical">Electrical</option>
          <option value="Painting">Painting</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Air Condition">Air Condition</option>
          <option value="Construction">Construction</option>
        </select>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            name="available"
            checked={formData.available}
            onChange={handleChange}
          />
          <span>Available for work</span>
        </label>

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Join Now
        </button>
      </form>
    </main>
  );
}