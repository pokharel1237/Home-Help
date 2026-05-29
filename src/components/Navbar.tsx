"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<null | { name: string; role: string }>({ name: "", role: "" });
  const [showMenu, setShowMenu] = useState(false);
  const router = useRouter();

  useEffect(() => {
  const checkUser = () => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    } else {
      setUser(null);
    }
  };

  checkUser();
  window.addEventListener("storage", checkUser);
  return () => window.removeEventListener("storage", checkUser);
}, []);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("login_time");
    setUser(null);
    router.replace("/");
  };

  const toggleMenu = () => setShowMenu((prev) => !prev);

  return (
    <nav className="bg-black text-white px-6 py-4 flex justify-between items-center">
      <Link href="/" className="text-lg font-bold">Home Help</Link>

      <div className="space-x-4 flex items-center">
        {!user?.name ? (
          <>
            <Link href="/signup">Sign Up</Link>
            <Link href="/join">Join as Provider</Link>
            <Link href="/login">Login</Link>
          </>
        ) : (
          <div className="relative">
            <button
              className="w-8 h-8 rounded-full bg-gray-200 text-black font-semibold text-sm flex items-center justify-center"
              onClick={toggleMenu}
            >
              {user.name[0]?.toUpperCase() || "U"}
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded shadow z-50">
                <Link href={`/dashboard/${user.role}/profile`} className="block px-4 py-2 hover:bg-gray-100">My Profile</Link>
                <Link href={`/dashboard/${user.role}`} className="block px-4 py-2 hover:bg-gray-100">Dashboard</Link>
                {user.role === "provider" && (
                  <Link href="/dashboard/provider/availability" className="block px-4 py-2 hover:bg-gray-100">
                    Set Availability
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}