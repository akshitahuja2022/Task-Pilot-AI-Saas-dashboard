import { NextRequest, NextResponse } from "next/server";

const protectedPrefixes = ["/dashboard", "/projects", "/tasks", "/ai"];
const authPages = ["/login", "/register"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = req.cookies.has("refreshToken");
  const isProtected = protectedPrefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (isProtected && !hasSession) return NextResponse.redirect(new URL("/login", req.url));
  if (authPages.includes(pathname) && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/tasks/:path*", "/ai/:path*", "/login", "/register"],
};