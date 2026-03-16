"use client";

import { useCallback, useEffect, useState } from "react";
import { getChatHistory, sendChatMessage } from "@/lib/api";
import type { ChatMessage } from "@/types";

export function useChat(lectureId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const history = await getChatHistory(lectureId);
      setMessages(history);
    } catch {
      // fresh chat — no history yet
    } finally {
      setLoading(false);
    }
  }, [lectureId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const send = useCallback(
    async (text: string) => {
      const optimistic: ChatMessage = {
        id: `temp-${Date.now()}`,
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimistic]);
      setSending(true);

      try {
        const reply = await sendChatMessage(lectureId, text);
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== optimistic.id),
          { ...optimistic, id: reply.id ? `user-${reply.id}` : optimistic.id },
          reply,
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: "Sorry, something went wrong. Please try again.",
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [lectureId]
  );

  return { messages, loading, sending, send };
}
