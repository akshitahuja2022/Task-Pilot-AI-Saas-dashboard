"use client";
import { useEffect, useState } from "react";
import { MessageSquare, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChatWindow from "@/components/ai/ChatWindow";
import { useAIChat } from "@/hooks/useAIChat";
import { aiService, type Conversation } from "@/services/ai.service";


export default function AIPage() {
    const chat = useAIChat();
    const [conversations, setConversations] = useState<Conversation[]>([]);

    useEffect(() => {
        aiService.conversations().then(setConversations).catch(() => { });
    }, [chat.conversationId]);

    const openConversation = async (id: string) => {
        try {
            const c = await aiService.conversation(id);
            chat.setMessages(c.messages.map((m) => ({ role: m.role, content: m.content })));
            chat.setConversationId(c._id);
        } catch { /* leave current chat untouched */ }
    };

    return (
        <div className="-m-4 min-h-full space-y-6 bg-slate-50 p-4 font-[family-name:var(--font-inter)] md:-m-6 md:p-6">
            <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-800">AI Assistant</h1>
                </div>
            </div>

            <div className="grid min-w-0 gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
                <aside className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                    <Button
                        variant="outline"
                        disabled={chat.loading}
                        className="h-10 w-full justify-start border-slate-200 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                        onClick={chat.reset}
                    >
                        <Plus className="mr-2 size-4" /> New chat
                    </Button>
                    <div className="flex items-center gap-2 px-2 pt-1">
                        <MessageSquare className="size-4 text-slate-400" aria-hidden="true" />
                        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Recent conversations</h2>
                    </div>
                    <div className="max-h-[40vh] space-y-1 overflow-y-auto md:max-h-[60vh]">
                        {conversations?.map((c) => {
                            const active = chat.conversationId === c._id;
                            return (
                                <button
                                    key={c._id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => openConversation(c._id)}
                                    className={`w-full truncate rounded-lg px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${active
                                        ? "bg-indigo-50 font-medium text-indigo-700"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                        }`}
                                >
                                    {c.title || "Untitled chat"}
                                </button>
                            );
                        })}
                        {conversations?.length === 0 && (
                            <p className="px-2 py-3 text-sm text-slate-500">No conversations yet.</p>
                        )}
                    </div>
                </aside>
                <ChatWindow chat={chat} />
            </div>
        </div>
    );
}