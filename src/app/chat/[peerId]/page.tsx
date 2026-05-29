// src\app\chat\[peerId]\page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type Message = {
  id: number;
  from: number;
  to: number;
  content: string;
  senderName: string;
  sentAt: string;
};

export default function ChatPage() {
  const { peerId } = useParams(); 
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; name: string; role: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  //  Load user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return router.replace("/login");
    const parsed = JSON.parse(stored);
    setUser(parsed);
  }, [router]);

  //  Connect to WebSocket
  useEffect(() => {
    if (!user) return;

    const ws = new WebSocket("ws://localhost:3001");

    ws.onopen = () => {
      console.log(" WebSocket connected");
      ws.send(JSON.stringify({ type: "register", userId: user.id }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "message") {
          setMessages((prev) => [...prev, data]);
        }
      } catch (err) {
        console.error("❌ Invalid WS message:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("❌ WebSocket error:", err);
    };

    ws.onclose = () => {
      console.log("❌ WebSocket disconnected");
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [user]);

  //  Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  //  Handle send
  const handleSend = () => {
    if (!socket || !user || !newMessage.trim()) return;

    const payload = {
      type: "message",
      from: user.id,
      to: parseInt(peerId as string),
      content: newMessage.trim(),
      senderName: user.name,
    };

    socket.send(JSON.stringify(payload));

    setMessages((prev) => [...prev, { ...payload, id: Date.now(), sentAt: new Date().toISOString() }]);
    setNewMessage("");
  };

  return (
    <main className="max-w-2xl mx-auto p-4">
      <h2 className="text-xl font-semibold mb-3">Chat with #{peerId}</h2>

      <div className="border rounded bg-gray-100 h-[400px] p-3 overflow-y-auto mb-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-2 max-w-[70%] ${
              msg.from === user?.id ? "ml-auto text-right" : "mr-auto text-left"
            }`}
          >
            <div
              className={`inline-block px-3 py-2 rounded-lg ${
                msg.from === user?.id ? "bg-green-600 text-white" : "bg-white text-black"
              }`}
            >
              <div className="text-xs font-semibold mb-1">{msg.senderName}</div>
              {msg.content}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {new Date(msg.sentAt).toLocaleTimeString()}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="flex gap-2">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          type="text"
          placeholder="Type message..."
          className="flex-1 border rounded px-3 py-2"
        />
        <button
          onClick={handleSend}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Send
        </button>
      </div>
    </main>
  );
}
