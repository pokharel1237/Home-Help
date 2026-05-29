"use client";
import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";

const DEFAULT_LAT = 27.7046;
const DEFAULT_LON = 85.3080;

export default function SignupPage() {
  // const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    lat: DEFAULT_LAT,
    lon: DEFAULT_LON,
  });

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData((prev) => ({
            ...prev,
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          }));
        },
        () => {}
      );
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
  const user = { ...data.user, lat: formData.lat, lon: formData.lon };
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("login_time", Date.now().toString());

  alert("Signup successful!");
  window.location.href = user.role === "customer" ? "/" : "/dashboard/provider";
} else {
      alert(data.error || "Signup failed");
    }
  };

  return (
    <main className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Sign Up</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Name" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="email" type="email" placeholder="Email" onChange={handleChange} required className="w-full border p-2 rounded" />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required className="w-full border p-2 rounded" />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Create Account</button>
      </form>
    </main>
  );
}