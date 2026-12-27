import { authRequired, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Document from "@/models/doc.model";
import { deleteDocument } from "@/lib/cloudinary";
import { ok, fail } from "@/lib/api";

export async function GET(request, { params }) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();
  try {
    await connectDB();
    const { id } = await params;
    const document = await Document.findOne({ _id: id, userId });
    if (!document) return fail("Document not found", 404);
    return ok({ document });
  } catch (error) {
    console.error("Document detail failed:", error);
    return fail("Unable to load document", 500);
  }
}

export async function PATCH(request, { params }) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const allowed = ["name", "ownerName", "description", "category", "documentDate", "notes", "isArchived"];
    const updates = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(body, key)) updates[key] = body[key];
    }
    if (Object.prototype.hasOwnProperty.call(body, "tags")) {
      updates.tags = Array.isArray(body.tags)
        ? body.tags.map((tag) => String(tag).trim()).filter(Boolean)
        : String(body.tags).split(",").map((tag) => tag.trim()).filter(Boolean);
    }
    if (updates.name && !updates.name.trim()) return fail("Document name is required");
    if (updates.documentDate) updates.documentDate = new Date(updates.documentDate);

    const document = await Document.findOneAndUpdate(
      { _id: id, userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!document) return fail("Document not found", 404);
    return ok({ document });
  } catch (error) {
    console.error("Document update failed:", error);
    return fail("Unable to update document", 500);
  }
}

export async function DELETE(request, { params }) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();
  try {
    await connectDB();
    const { id } = await params;
    const document = await Document.findOne({ _id: id, userId });
    if (!document) return fail("Document not found", 404);

    const deleted = await deleteDocument(document.storageKey, document.resourceType);
    if (deleted.result !== "ok" && deleted.result !== "not found") {
      return fail("Cloudinary deletion failed; document was kept", 502);
    }
    await Document.deleteOne({ _id: id, userId });
    return ok({ message: "Document deleted" });
  } catch (error) {
    console.error("Document deletion failed:", error);
    return fail("Unable to delete document", 500);
  }
}
