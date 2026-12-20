import z from "zod";
import Conversation from "../models/Conversation.js";
import { streamChat, toHttpError } from "../services/ai.service.js";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  conversationId: z.string().optional(),
});

// ---- Streaming chat ----
export const chat = async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ message: "Invalid message" });
  const { message, conversationId } = parsed.data;

  let convo = conversationId
    ? await Conversation.findOne({
        _id: conversationId,
        user: req.user.id,
      })
    : null;
  if (conversationId && !convo)
    return res.status(404).json({ message: "Conversation not found" });
  if (!convo)
    convo = new Conversation({
      user: req.user.id,
      title: message.slice(0, 50),
    });

  convo.messages.push({ role: "user", content: message });
  const history = convo.messages
    .slice(-20) // cap context size
    .map((m) => ({ role: m.role, content: m.content }));
  while (history.length > 1 && history[0].role !== "user") history.shift();

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

  let full = "";
  try {
    const stream = await streamChat(history);
    for await (const chunk of stream) {
      if (chunk.text) {
        full += chunk.text;
        send({ delta: chunk.text });
      }
    }
    convo.messages.push({ role: "model", content: full });
    await convo.save();
    send({ done: true, conversationId: convo._id });
  } catch (err) {
    console.error("AI chat error:", err);
    send({ error: toHttpError(err).message });
  } finally {
    res.end();
  }
};

export const listConversations = async (req, res) => {
  const items = await Conversation.find({ user: req.user.id })
    .select("title updatedAt")
    .sort({ updatedAt: -1 })
    .limit(50);
  res.json(items);
};

export const getConversation = async (req, res) => {
  const convo = await Conversation.findOne({
    _id: req.params.id,
    user: req.user.id,
  });
  if (!convo)
    return res.status(404).json({ message: "Conversation not found" });
  res.json(convo);
};
