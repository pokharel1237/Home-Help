"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ServiceCategoryGrid from "@/components/ServiceCategoryGrid";

export default function Home() {
  const [query, setQuery] = useState("");
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (user?.id && user.role === "customer") {
      fetch(`/api/recommendations?user_id=${user.id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.recommendations) {
            setRecommendation(data.recommendations);
          }
        })
        .catch((err) => {
          console.error("Failed to fetch recommendation:", err);
        });
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      router.push(`/search?query=${encodeURIComponent(q)}`);
    }
  };

  return (
    <main className="bg-white min-h-screen">
      {/* Search Section */}
      <section className="bg-gray-100 py-20">
        <div className="max-w-screen-md mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-8">Search For Services</h1>

          <form
            onSubmit={handleSearch}
            className="flex w-full sm:w-[650px] mx-auto border rounded overflow-hidden bg-white shadow"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What can we help you with?"
              className="flex-1 px-4 py-3 text-lg outline-none"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 text-lg hover:bg-blue-700"
            >
              🔍
            </button>
          </form>

          {/* 🎨 Stylized Recommendation */}
          {recommendation && (
            <div className="text-center mt-10">
              <button
                onClick={() => router.push(`/search?query=${recommendation}`)}
                className="text-black-700 hover:text-blue-900 text-lg font-semibold  transition"
              >
                🎨 {recommendation.charAt(0).toUpperCase() + recommendation.slice(1)} services near you
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Popular Services Section */}
      <section className="pt-0 pb-20">
        <div className="max-w-6xl mx-auto px-4">
          <ServiceCategoryGrid />
        </div>
      </section>

      {/* About Us & Contact Us Section */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-12">
          {/* About Us */}
          <div>
            <h2 className="text-2xl font-bold mb-4">About Home Help</h2>
            <p className="text-gray-700">
              Home Help is a trusted online platform that connects you with skilled and reliable
              service providers in your area. Whether you need plumbing, electrical work, cleaning,
              or construction services, we have got you covered.
            </p>
            <p className="text-gray-700 mt-4">
              Our mission is to simplify home maintenance by making it easy to find, book, and
              review professionals — all in one place. With transparent ratings, verified providers,
              and real-time booking, you can rest assured you are getting the best service possible.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <p className="text-gray-700 mb-2">📞 Phone: 9800000000</p>
            <p className="text-gray-700 mb-2">📍 Address: Kathmandu, Nepal</p>
            <p className="text-gray-700 mb-2">📧 Email: support@homehelp.com</p>
            <div className="mt-4 flex gap-4 text-xl">
              <a href="#" className="text-blue-600 hover:text-blue-800">Facebook</a>
              <a href="#" className="text-blue-400 hover:text-blue-600">Twitter</a>
              <a href="#" className="text-pink-600 hover:text-pink-800">Instagram</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}