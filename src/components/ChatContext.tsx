// src\components\ChatContext.tsx
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";

type ChatContextType = {
  isOpen: boolean;
  peerId: number | null;
  peerName: string;
  socket: WebSocket | null;
  openChat: (peerId: number, peerName: string) => void;
  closeChat: () => void;
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [peerId, setPeerId] = useState<number | null>(null);
  const [peerName, setPeerName] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);

  const userRef = useRef<{ id: number; name: string; role: string } | null>(null);

  //  Setup WebSocket and auto-register
  useEffect(() => {
  const stored = localStorage.getItem("user");
  if (!stored) return;

  const user = JSON.parse(stored);
  userRef.current = user;

  const ws = new WebSocket("ws://localhost:3001");

  ws.onopen = () => {
    console.log(" WebSocket connected");
    ws.send(
      JSON.stringify({
        type: "register",
        userId: user.id,
        userName: user.name,
      })
    );
  };

  //  Auto-open chat on receiving message if provider
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.type === "message") {
      const currentUser = userRef.current;
      if (currentUser?.role === "provider") {
        setPeerId(data.message.sender_id);
        setPeerName(data.message.sender_name);
        setIsOpen(true);
      }
    }
  };

  ws.onclose = () => {
    console.log("WebSocket disconnected");
  };

  ws.onerror = (err) => {
    console.error("WebSocket error:", err);
  };

  setSocket(ws);
  return () => ws.close();
}, []);


  const openChat = (id: number, name: string) => {
    setPeerId(id);
    setPeerName(name);
    setIsOpen(true);
  };

  const closeChat = () => {
    setIsOpen(false);
    setPeerId(null);
    setPeerName("");
  };

  return (
    <ChatContext.Provider
      value={{ isOpen, peerId, peerName, socket, openChat, closeChat }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
