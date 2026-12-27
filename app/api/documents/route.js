import { authRequired, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Document from "@/models/doc.model";
import { uploadDocument } from "@/lib/cloudinary";
import { ok, fail } from "@/lib/api";

export async function GET(request) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const category = searchParams.get("category");
    const favourite = searchParams.get("favourite");
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 24)));

    const query = { userId, isArchived: false };
    if (category && category !== "All") query.category = category;
    if (favourite === "true") query.isFavourite = true;
    if (search) {
      const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [
        { name: pattern },
        { tags: pattern },
        { category: pattern },
        { ownerName: pattern },
        { description: pattern },
      ];
    }

    const sortOption = sort === "oldest"
      ? { createdAt: 1 }
      : sort === "alphabetical"
        ? { name: 1 }
        : { createdAt: -1 };

    const [documents, total] = await Promise.all([
      Document.find(query).sort(sortOption).skip((page - 1) * limit).limit(limit),
      Document.countDocuments(query),
    ]);

    return ok({ documents, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error("Document list failed:", error);
    return fail("Unable to load documents", 500);
  }
}

export async function POST(request) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();

  try {
    await connectDB();
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") return fail("No file selected");

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) return fail("Only PDF, JPG, JPEG, PNG, and WEBP files are allowed");
    if (file.size > 10 * 1024 * 1024) return fail("File size must be 10 MB or less");

    const name = form.get("name")?.toString().trim();
    if (!name) return fail("Document name is required");

    const bytes = await file.arrayBuffer();
    const uploaded = await uploadDocument(Buffer.from(bytes), file.type, file.name);
    const tags = (form.get("tags")?.toString() || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const document = await Document.create({
      userId,
      name,
      originalName: file.name,
      ownerName: form.get("ownerName")?.toString().trim() || "",
      description: form.get("description")?.toString().trim() || "",
      category: form.get("category")?.toString().trim() || "Other",
      tags,
      fileType: file.type === "application/pdf" ? "PDF" : "Image",
      mimeType: file.type,
      fileSize: file.size,
      storageKey: uploaded.public_id,
      assetId: uploaded.asset_id,
      documentUrl: uploaded.secure_url,
      resourceType: uploaded.resource_type,
      documentDate: form.get("documentDate")?.toString() ? new Date(form.get("documentDate").toString()) : null,
      notes: form.get("notes")?.toString().trim() || "",
    });

    const safeDocument = document.toObject();
    delete safeDocument.documentUrl;
    delete safeDocument.assetId;
    delete safeDocument.password;
    return ok({ document: safeDocument }, 201);
  } catch (error) {
    console.error("Document upload failed:", error);
    return fail("Unable to upload document", 500);
  }
}
