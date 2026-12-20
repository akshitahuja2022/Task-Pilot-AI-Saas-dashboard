import express from "express";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import {
  chat,
  listConversations,
  getConversation,
} from "../controllers/ai.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.user?.id?.toString() || ipKeyGenerator(req.ip),
  message: { message: "Too many AI requests. Slow down a little." },
});

router.use(authenticate);
router.post("/chat", aiLimiter, chat);
router.get("/conversations", listConversations);
router.get("/conversations/:id", getConversation);

export default router;
