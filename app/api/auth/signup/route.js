import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/user.model";
import { signToken, COOKIE_NAME, cookieOptions } from "@/lib/auth";
import { ok, fail } from "@/lib/api";

export async function POST(request) {
  try {
    const { name, email, password, confirmPassword } = await request.json();
    if (!name?.trim() || !email?.trim() || !password || !confirmPassword) return fail("All fields are required");
    if (password !== confirmPassword) return fail("Passwords do not match");
    if (password.length < 8) return fail("Password must be at least 8 characters");

    await connectDB();
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return fail("Email is already registered", 409);

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });
    const response = ok({ user: { id: user._id, name: user.name, email: user.email } }, 201);
    response.cookies.set(COOKIE_NAME, signToken(user._id.toString()), cookieOptions());
    return response;
  } catch (error) {
    console.error("Signup failed:", error);
    return fail("Unable to create account", 500);
  }
}
