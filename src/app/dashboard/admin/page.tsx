"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CustomerProfile() {
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      router.push("/login");
      return;
    }
    const user = JSON.parse(stored);
    if (user.role !== "customer") {
      router.push("/");
    }
  }, [router]);

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Customer Profile</h1>
      <p>This is a protected page for customers only.</p>
    </main>
  );
}