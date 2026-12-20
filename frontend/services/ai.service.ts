import { api } from "@/lib/api";

export interface Conversation {
  _id: string;
  title: string;
  updatedAt: string;
}
export interface ConversationDetail {
  _id: string;
  title: string;
  messages: { role: "user" | "model"; content: string }[];
}

export const aiService = {
  conversations: () => api<Conversation[]>("/ai/conversations"),
  conversation: (id: string) =>
    api<ConversationDetail>(`/ai/conversations/${id}`),
};
