import { authRequired, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Document from "@/models/doc.model";
import { ok, fail } from "@/lib/api";

export async function PATCH(request, { params }) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const document = await Document.findOne({ _id: id, userId });
    if (!document) return fail("Document not found", 404);

    const nextValue = typeof body.isFavourite === "boolean" ? body.isFavourite : !document.isFavourite;
    document.isFavourite = nextValue;
    await document.save();
    return ok({ document });
  } catch (error) {
    console.error("Favourite update failed:", error);
    return fail("Unable to update favourite", 500);
  }
}
