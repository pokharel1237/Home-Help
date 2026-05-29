// src/app/services/page.tsx
import { client } from "@/lib/db";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
interface ServicesPageProps {
  searchParams: {
    category?: string;
  };
}

export default async function ServicesPage({ searchParams }:ServicesPageProps ) {
  const category = searchParams.category;

  let providers = [];

  try {
    if (category) {
      const res = await client.query(
        "SELECT * FROM providers WHERE category = $1 ORDER BY id DESC",
        [category]
      );
      providers = res.rows;
    } else {
      const res = await client.query("SELECT * FROM providers ORDER BY id DESC");
      providers = res.rows;
    }
  } catch (err) {
    console.error("Error fetching providers:", err);
    notFound();
  }

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        {category ? `${category} Providers` : "All Service Providers"}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {providers.map((p) => (
          <div key={p.id} className="border rounded p-4 shadow">
            <h2 className="text-xl font-semibold">{p.name}</h2>
            <p className="text-gray-600">{p.category}</p>
            <p className="my-2">{p.description}</p>
            <p className="text-sm text-gray-500">{p.phone} | {p.email}</p>
            <a
              href={`/book/${p.id}`}
              className="mt-3 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Book Now
            </a>
          </div>
        ))}
      </div>
    </main>
  );
}
