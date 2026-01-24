"use client";

import { createContext, useContext, useState, useEffect } from "react";

const ChatColorContext = createContext();

const CHAT_COLORS = [
  { id: "blue", name: "Blue", class: "chat-bubble-blue", gradient: "from-blue-600 to-cyan-600" },
  { id: "cyan", name: "Cyan", class: "chat-bubble-cyan", gradient: "from-cyan-600 to-blue-600" },
];

export function ChatColorProvider({ children }) {
  const [chatColor, setChatColor] = useState("blue");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedColor = localStorage.getItem("chatColor");
    if (savedColor && CHAT_COLORS.find(c => c.id === savedColor)) {
      setChatColor(savedColor);
    }
  }, []);

  const changeChatColor = (colorId) => {
    if (CHAT_COLORS.find(c => c.id === colorId)) {
      setChatColor(colorId);
      localStorage.setItem("chatColor", colorId);
    }
  };

  const getCurrentColor = () => {
    return CHAT_COLORS.find(c => c.id === chatColor) || CHAT_COLORS[0];
  };

  return (
    <ChatColorContext.Provider value={{ chatColor, changeChatColor, getCurrentColor, CHAT_COLORS, mounted }}>
      {children}
    </ChatColorContext.Provider>
  );
}

export function useChatColor() {
  const context = useContext(ChatColorContext);
  if (!context) {
    throw new Error("useChatColor must be used within a ChatColorProvider");
  }
  return context;
}
