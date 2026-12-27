import { COOKIE_NAME, cookieOptions } from "@/lib/auth";
import { ok } from "@/lib/api";

export async function POST() {
  const response = ok({ message: "Logged out" });
  response.cookies.set(COOKIE_NAME, "", { ...cookieOptions(), maxAge: 0 });
  return response;
}
