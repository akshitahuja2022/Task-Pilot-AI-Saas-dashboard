"use client";
import { useState, useRef, useEffect } from "react";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { useAIChat } from "@/hooks/useAIChat";
import ReactMarkdown from "react-markdown";

export default function ChatWindow({ chat }: { chat: ReturnType<typeof useAIChat> }) {
    const { messages, loading, error, send } = chat;
    const [input, setInput] = useState("");
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;
        send(input.trim());
        setInput("");
    };

    return (
        <section className="flex h-[70vh] a flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white font-[family-name:var(--font-inter)] shadow-sm">
            <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Bot className="size-5" aria-hidden="true" />
                </span>
                <div>
                    <h2 className="text-sm font-semibold text-slate-800">AI Assistant</h2>
                    <p className="mt-0.5 text-xs text-slate-500">Ask about productivity, planning and project management.</p>
                </div>
            </header>
            <div
                role="log"
                aria-label="Chat messages"
                aria-live="polite"
                className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4 sm:p-5"
            >
                {messages.length === 0 && !error && (
                    <div className="flex h-full min-h-48 flex-col items-center justify-center px-4 text-center">
                        <span className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                            <Sparkles className="size-5" aria-hidden="true" />
                        </span>
                        <p className="text-sm font-medium text-slate-700">How can I help?</p>
                        <p className="mt-1 max-w-xs text-sm text-slate-500">
                            Ask about productivity, planning, or your projects.
                        </p>
                    </div>
                )}
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                        {m.content ? (
                            m.role === "model" ? (
                                <div className="[&_a]:text-indigo-600 [&_a]:underline [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_li]:mb-1 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5">
                                    <ReactMarkdown>{m.content}</ReactMarkdown>
                                </div>
                            ) : (
                                m.content
                            )
                        ) : (
                            loading && <Loader2 className="size-4 animate-spin text-indigo-600" aria-label="Assistant is responding" />
                        )}
                    </div>
                ))}
                {error && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </p>
                )}
                <div ref={bottomRef} />
            </div>
            <form onSubmit={submit} className="flex items-center gap-2 border-t border-slate-100 bg-white p-3 sm:p-4">
                <Input
                    aria-label="Message the AI assistant"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about productivity or projects…"
                    maxLength={2000}
                    className="h-11 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                />
                <Button
                    type="submit"
                    aria-label="Send message"
                    disabled={loading || !input.trim()}
                    className="size-11 shrink-0 bg-indigo-600 text-white hover:bg-indigo-700"
                >
                    <Send className="size-4" />
                </Button>
            </form>
        </section>
    );
}