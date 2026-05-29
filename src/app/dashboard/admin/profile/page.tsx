"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Admin = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function AdminProfilePage() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.replace("/login");
      return;
    }

    const user = JSON.parse(stored);
    if (user.role !== "admin") {
      router.replace("/");
      return;
    }

    setAdmin(user);
  }, [router]);

  if (!admin) return <p className="p-6">Loading...</p>;

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Profile</h1>
      <p><strong>Name:</strong> {admin.name}</p>
      <p><strong>Email:</strong> {admin.email}</p>
      <p><strong>Role:</strong> {admin.role}</p>
    </main>
  );
}