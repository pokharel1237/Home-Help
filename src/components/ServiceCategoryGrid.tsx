"use client";

import { useRouter } from "next/navigation";

const categories = [
  { name: "Handyman", icon: "🧰" },
  { name: "Repair", icon: "🛠️" },
  { name: "Plumbing", icon: "🚰" },
  { name: "Electrical", icon: "💡" },
  { name: "Painting", icon: "🧹" },
  { name: "Cleaning", icon: "🧼" },
  { name: "Air Condition", icon: "❄️" },
  { name: "Construction", icon: "🧱" },
];

export default function ServiceCategoryGrid() {
  const router = useRouter();

  const handleClick = (category: string) => {
    router.push(`/search?query=${encodeURIComponent(category)}`);
  };

  return (
    <section className="py-10 bg-white">
      <div className="w-full overflow-x-auto">
        <div className="flex justify-center gap-6 min-w-max px-4">
          {categories.map((c) => (
            <button
              key={c.name}
              onClick={() => handleClick(c.name)}
              className="flex flex-col items-center p-4 min-w-[100px] hover:bg-gray-100 rounded transition"
            >
              <span className="text-3xl">{c.icon}</span>
              <span className="mt-2 text-gray-700 text-sm">{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}