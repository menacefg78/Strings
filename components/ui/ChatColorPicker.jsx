"use client";

import { useChatColor } from "@/components/providers/ChatColorProvider";

export default function ChatColorPicker() {
  const { chatColor, changeChatColor, CHAT_COLORS } = useChatColor();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-400">Chat Color:</span>
      <div className="flex gap-1">
        {CHAT_COLORS.map((color) => (
          <button
            key={color.id}
            onClick={() => changeChatColor(color.id)}
            className={`w-6 h-6 rounded-full transition-all duration-200 ${
              color.class
            } ${
              chatColor === color.id
                ? "ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0f] scale-110"
                : "opacity-70 hover:opacity-100"
            }`}
            title={color.name}
          />
        ))}
      </div>
    </div>
  );
}
