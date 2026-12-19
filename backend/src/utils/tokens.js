import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const isProd = process.env.NODE_ENV === "production";
const cookieBase = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax",
  path: "/",
};

const signAccess = (p) =>
  jwt.sign(p, process.env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
const signRefresh = (p) =>
  jwt.sign(p, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

export const verifyAccess = (t) => jwt.verify(t, process.env.JWT_ACCESS_SECRET);
export const verifyRefresh = (t) =>
  jwt.verify(t, process.env.JWT_REFRESH_SECRET);

export function setAuthCookies(res, p) {
  res.cookie("accessToken", signAccess(p), {
    ...cookieBase,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", signRefresh(p), {
    ...cookieBase,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie("accessToken", cookieBase);
  res.clearCookie("refreshToken", cookieBase);
}
