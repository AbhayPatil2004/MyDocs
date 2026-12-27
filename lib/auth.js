import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const COOKIE_NAME = "docvault_token";

export function signToken(userId) {
  const secret = process.env.JWT_SECRET || process.env.TOKEN_SECRET;
  if (!secret) throw new Error("Set JWT_SECRET (or TOKEN_SECRET) in your environment");
  return jwt.sign({ userId }, secret, { expiresIn: "7d" });
}

export function verifyToken(token) {
  const secret = process.env.JWT_SECRET || process.env.TOKEN_SECRET;
  if (!secret) throw new Error("Set JWT_SECRET (or TOKEN_SECRET) in your environment");
  return jwt.verify(token, secret);
}

export async function getSessionUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    return verifyToken(token).userId;
  } catch {
    return null;
  }
}

export function authRequired(request) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    return verifyToken(token).userId;
  } catch {
    return null;
  }
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}
