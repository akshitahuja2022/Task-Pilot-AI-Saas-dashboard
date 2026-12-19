import { verifyAccess } from "../utils/tokens.js";

export function authenticate(req, res, next) {
  const token = req.cookies?.accessToken;
  if (!token) return res.status(401).json({ message: "Not authenticated" });
  try {
    req.user = verifyAccess(token);
    next();
  } catch {
    res.status(401).json({ message: "Token expired or invalid" });
  }
}

export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
