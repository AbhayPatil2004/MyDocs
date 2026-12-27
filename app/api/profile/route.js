import { authRequired, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/user.model";
import { ok, fail } from "@/lib/api";

export async function PATCH(request) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();

  try {
    const { name } = await request.json();
    if (!name?.trim()) return fail("Name is required");
    await connectDB();
    const user = await User.findByIdAndUpdate(
      userId,
      { name: name.trim() },
      { new: true, runValidators: true }
    ).select("-password");
    return ok({ user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt } });
  } catch (error) {
    console.error("Profile update failed:", error);
    return fail("Unable to update profile", 500);
  }
}
