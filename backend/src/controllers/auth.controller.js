import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { registerSchema, loginSchema } from "../validators/auth.js";
import {
  setAuthCookies,
  clearAuthCookies,
  verifyRefresh,
} from "../utils/tokens.js";

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      })),
    });
  }
  const { name, email, password } = parsed.data;
  if (await User.exists({ email })) {
    return res.status(409).json({ message: "Email already registered" });
  }
  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashed });
  setAuthCookies(res, { id: user.id, role: user.role });
  res
    .status(201)
    .json({ message: "User register successfully", user: publicUser(user) });
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ message: "Invalid email or password" });
  const { email, password } = parsed.data;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  setAuthCookies(res, { id: user.id, role: user.role });
  res.json({ message: "User login successfully", user: publicUser(user) });
}

export async function refresh(req, res) {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ message: "No refresh token" });
  try {
    const payload = verifyRefresh(token);
    const user = await User.findById(payload.id);
    if (!user) throw new Error("User not found");
    setAuthCookies(res, { id: user.id, role: user.role });
    res.json({ ok: true });
  } catch {
    clearAuthCookies(res);
    res.status(401).json({ message: "Session expired" });
  }
}

export function logout(_req, res) {
  clearAuthCookies(res);
  res.json({ ok: true, message: "Logout Successfully" });
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ message: "User Fetched Successfully", user: publicUser(user) });
}
