// src/components/ChatBox.tsx
"use client";

import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { useChat } from "./ChatContext";
import { xorEncrypt, xorDecrypt, generateAESKey } from "@/lib/aes-utils";
import { rsaEncrypt, rsaDecrypt } from "@/lib/rsa-utils";

type Message = {
  id?: number;
  sender_id: number;
  receiver_id: number;
  sender_name: string;
  content: string;
  sent_at?: string;
  encrypted?: boolean;
  aes_key?: string;
};

type ChatPeer = { id: number; name: string };

export default function ChatBox() {
  const {
    isOpen,
    peerId,
    peerName,
    socket,
    closeChat,
    openChat,
  } = useChat();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [minimized, setMinimized] = useState(false);
  const [user, setUser] = useState<{ id: number; name: string } | null>(null);
  const [chatPeers, setChatPeers] = useState<ChatPeer[]>([]);
  const [showChatList, setShowChatList] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser({ id: parsed.id, name: parsed.name });
    }
  }, []);

  useEffect(() => {
    if (!user || !showChatList) return;
    fetch(`/api/chats?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setChatPeers(data))
      .catch((err) => console.error("Failed to fetch chat history", err));
  }, [user, showChatList]);

  useEffect(() => {
    if (socket && isOpen && peerId && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: "fetch-history", peerId }));
    }
  }, [socket, isOpen, peerId]);

  useEffect(() => {
    if (!socket || !user) return;

    const handleMessage = async (event: MessageEvent) => {
      const data = JSON.parse(event.data);

      if (data.type === "message" && data.message) {
        const { message } = data;

        try {
          const privateKeyRaw = localStorage.getItem("rsa_private_key");
          if (!privateKeyRaw) throw new Error("No private key");

          const privateKey: [number, number] = JSON.parse(privateKeyRaw);

          // Step 2: Decrypt full AES key
          const encryptedParts = message.aes_key?.split("-") || [];
          const aesKey = encryptedParts
            .map((part: string) =>
              String.fromCharCode(rsaDecrypt(Number(part), privateKey))
            )
            .join("");

          // Step 3: Decrypt message content using XOR
          const decryptedContent = xorDecrypt(message.content, aesKey);
          message.content = decryptedContent;
          message.encrypted = false;
        } catch (err) {
          console.warn("❌ Could not decrypt message", err);
          message.content = "[Encrypted]";
        }

        setMessages((prev) => [...prev, message]);
      } else if (data.type === "history" && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    };

    socket.addEventListener("message", handleMessage);
    return () => socket.removeEventListener("message", handleMessage);
  }, [socket, user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
  console.log(" Send button clicked");
  if (!input.trim() || !peerId || !socket || socket.readyState !== WebSocket.OPEN || !user) {
    console.warn("Send aborted due to missing input/socket/user/peer");
    return;
  }

  // 1️ Generate AES key
  const aesKey = generateAESKey();

  //  Encrypt content
  const encryptedContent = xorEncrypt(input.trim(), aesKey);

  //  Get peer's public RSA key
  let publicKeyStr = localStorage.getItem(`rsa_public_key_${peerId}`);
  if (!publicKeyStr) {
    try {
      const res = await fetch(`/api/public-key?userId=${peerId}`);
      const data = await res.json();
      if (res.ok && data.publicKey) {
        publicKeyStr = JSON.stringify(data.publicKey);
        localStorage.setItem(`rsa_public_key_${peerId}`, publicKeyStr);
        console.log(" Fetched and stored peer RSA public key");
      } else {
        console.warn(" Could not load peer public key", data.error);
        return;
      }
    } catch (err) {
      console.error(" Error fetching peer public key", err);
      return;
    }
  }

  const publicKey = JSON.parse(publicKeyStr); // [e, n]

  // 4 Encrypt full AES key char-by-char
  const encryptedAESKey = aesKey
    .split("")
    .map((char) => rsaEncrypt(char.charCodeAt(0).toString(), publicKey))
    .join("-");

  //  Build message object
  const msg = {
    sender_id: user.id,
    receiver_id: peerId,
    sender_name: user.name,
    content: encryptedContent,
    aes_key: encryptedAESKey,
    encrypted: true,
    sent_at: new Date().toISOString(),
  };

  // 6️⃣ Send to WebSocket
  socket.send(JSON.stringify({
    type: "message",
    to: peerId,
    content: msg.content,
    aes_key: msg.aes_key,
    encrypted: true,
    sender_name: msg.sender_name,
  }));

  // 7️⃣ Locally decrypt before adding to UI
  const { xorDecrypt } = await import("@/lib/aes-utils");
  const decryptedContent = xorDecrypt(msg.content, aesKey);

  setMessages((prev) => [
    ...prev,
    { ...msg, content: decryptedContent, encrypted: false }
  ]);

  setInput("");
};


  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen && !showChatList) {
    return (
      <button
        onClick={() => setShowChatList(true)}
        className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-blue-700"
      >
        💬 Chat
      </button>
    );
  }

  if (showChatList && !isOpen && user) {
    return (
      <div className="fixed bottom-6 right-6 z-50 w-80 bg-white rounded shadow-lg border border-gray-300">
        <div className="bg-blue-600 text-white px-4 py-2 rounded-t font-semibold text-sm flex justify-between items-center">
          💬 Chat History
          <button onClick={() => setShowChatList(false)} className="text-white text-lg font-bold">
            ×
          </button>
        </div>
        <div className="p-2 max-h-80 overflow-y-auto text-sm">
          {chatPeers.length === 0 ? (
            <p className="text-gray-500">No previous conversations</p>
          ) : (
            chatPeers.map((peer) => (
              <button
                key={peer.id}
                onClick={async () => {
                  openChat(peer.id, peer.name);
                  setShowChatList(false);

                  try {
                    const res = await fetch(`/api/public-key?userId=${peer.id}`);
                    const data = await res.json();
                    if (res.ok && data.publicKey) {
                      localStorage.setItem(
                        `rsa_public_key_${peer.id}`,
                        JSON.stringify(data.publicKey)
                      );
                    } else {
                      console.warn("⚠️ Could not load peer public key", data.error);
                    }
                  } catch (err) {
                    console.error("❌ Error fetching peer public key", err);
                  }
                }}
                className="w-full text-left px-3 py-2 mb-1 rounded hover:bg-gray-100 border border-gray-200"
              >
                {peer.name}
              </button>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 bg-white rounded shadow-lg border border-gray-300 flex flex-col">
      <div
        className="bg-blue-600 text-white px-4 py-2 flex justify-between items-center rounded-t cursor-pointer"
        onClick={() => setMinimized(!minimized)}
      >
        <span className="font-semibold text-sm">Chat with {peerName}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            closeChat();
          }}
          className="text-lg font-bold hover:text-red-300 transition"
        >
          ×
        </button>
      </div>

      {minimized ? (
        <div className="text-center text-sm text-gray-600 py-4">Chat minimized</div>
      ) : (
        <>
          <div className="flex-1 p-3 overflow-y-auto max-h-80">
            {messages.map((msg, index) => (
              <div key={index} className={`mb-2 ${msg.sender_id === user?.id ? "text-right" : "text-left"}`}>
                <div className={`inline-block px-3 py-2 rounded-lg ${msg.sender_id === user?.id ? "bg-blue-500 text-white" : "bg-gray-200 text-black"}`}>
                  <div className="text-xs font-semibold mb-1">{msg.sender_name}</div>
                  {msg.content}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(msg.sent_at || "").toLocaleTimeString()}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="p-2 border-t flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1 border rounded px-2 py-1 text-sm"
            />
            <button
              onClick={handleSend}
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
            >
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
}
