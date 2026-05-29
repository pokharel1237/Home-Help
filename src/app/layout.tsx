//layout
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatBox from "@/components/ChatBox";
import { ChatProvider } from "@/components/ChatContext";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home Help - Nepal",
  description: "Find trusted local service providers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const user =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "null")
      : null;

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <ChatProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ChatBox/>
        </ChatProvider>
      </body>
    </html>
  );
}
