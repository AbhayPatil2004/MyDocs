import { authRequired, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/user.model";
import Document from "@/models/doc.model";
import { ok, fail } from "@/lib/api";

export async function GET(request) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();

  try {
    await connectDB();
    const [user, documentCount] = await Promise.all([
      User.findById(userId).select("-password"),
      Document.countDocuments({ userId }),
    ]);
    if (!user) return unauthorized();
    return ok({ user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt }, documentCount });
  } catch (error) {
    console.error("Get profile failed:", error);
    return fail("Unable to load profile", 500);
  }
}
