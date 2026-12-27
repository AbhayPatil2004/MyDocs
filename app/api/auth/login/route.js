import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/user.model";
import { signToken, COOKIE_NAME, cookieOptions } from "@/lib/auth";
import { ok, fail } from "@/lib/api";

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    if (!email?.trim() || !password) return fail("Email and password are required");

    await connectDB();
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return fail("Invalid email or password", 401);

    const response = ok({ user: { id: user._id, name: user.name, email: user.email } });
    response.cookies.set(COOKIE_NAME, signToken(user._id.toString()), cookieOptions());
    return response;
  } catch (error) {
    console.error("Login failed:", error);
    return fail("Unable to log in", 500);
  }
}
