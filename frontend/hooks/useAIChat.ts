"use client";
import { useState, useCallback } from "react";

export type Msg = { role: "user" | "model"; content: string };

export function useAIChat(apiUrl = "") {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [conversationId, setConversationId] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (text: string) => {
      setError(null);
      setLoading(true);
      setMessages((m) => [
        ...m,
        { role: "user", content: text },
        { role: "model", content: "" },
      ]);

      try {
        const post = () =>
          fetch(`${apiUrl}/api/ai/chat`, {
            method: "POST",
            credentials: "include", // your HTTP-only cookie auth
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: text, conversationId }),
          });

        let res = await post();
        if (res.status === 401) {
          const r = await fetch(`${apiUrl}/api/auth/refresh`, {
            method: "POST",
            credentials: "include",
          });
          if (r.ok) res = await post();
        }
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => ({}));
          throw new Error(
            res.status === 429
              ? j.message ||
                  "Too many requests. Please wait a minute and try again."
              : j.message || "Request failed",
          );
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let received = false;

        const handle = (ev: string) => {
          const line = ev.split("\n").find((l) => l.startsWith("data:"));
          if (!line) return;
          const raw = line.slice(5).trim();
          if (!raw || raw === "[DONE]") return;
          const data = JSON.parse(raw);
          if (data.error) throw new Error(data.error);
          const delta = data.delta ?? data.text ?? data.content ?? data.chunk;
          if (delta) {
            received = true;
            setMessages((m) => {
              const copy = [...m];
              copy[copy.length - 1] = {
                role: "model",
                content: copy[copy.length - 1].content + delta,
              };
              return copy;
            });
          }
          if (data.conversationId) setConversationId(data.conversationId);
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder
            .decode(value, { stream: true })
            .replace(/\r\n/g, "\n");
          const events = buffer.split("\n\n");
          buffer = events.pop() ?? "";
          events.forEach(handle);
        }
        if (buffer.trim()) handle(buffer); // last event without a trailing blank line

        if (!received)
          throw new Error(
            "The assistant returned an empty response. Check the backend logs.",
          );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Request failed");
        setMessages((m) =>
          m[m.length - 1]?.content === "" ? m.slice(0, -1) : m,
        );
      } finally {
        setLoading(false);
      }
    },
    [apiUrl, conversationId],
  );

  const reset = () => {
    setMessages([]);
    setConversationId(undefined);
    setError(null);
  };

  return {
    messages,
    setMessages,
    conversationId,
    setConversationId,
    loading,
    error,
    send,
    reset,
  };
}
