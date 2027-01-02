import { authRequired, unauthorized } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Document from "@/models/doc.model";
import mongoose from "mongoose";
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
    const fileType = searchParams.get("type");
    const archived = searchParams.get("archived") === "true";
    const sort = searchParams.get("sort") || "newest";
    const includeSummary = searchParams.get("summary") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 24)));

    const query = { userId, isArchived: archived };
    if (category && category !== "All") query.category = category;
    if (favourite === "true") query.isFavourite = true;
    if (fileType === "PDF" || fileType === "Image") query.fileType = fileType;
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

    const sortOptions = {
      oldest: { createdAt: 1 },
      name: { name: 1 },
      alphabetical: { name: 1 },
      size: { fileSize: -1 },
      "size-asc": { fileSize: 1 },
      "size-desc": { fileSize: -1 },
    };
    const sortOption = sortOptions[sort] || { createdAt: -1 };

    const [documents, total, aggregates, categoryCounts] = await Promise.all([
      Document.find(query).sort(sortOption).skip((page - 1) * limit).limit(limit),
      Document.countDocuments(query),
      includeSummary
        ? Document.aggregate([
          { $match: { userId: new mongoose.Types.ObjectId(userId) } },
          {
            $group: {
              _id: null,
              totalDocuments: { $sum: 1 },
              archivedDocuments: { $sum: { $cond: ["$isArchived", 1, 0] } },
              favouriteDocuments: {
                $sum: { $cond: [{ $and: ["$isFavourite", { $ne: ["$isArchived", true] }] }, 1, 0] },
              },
              storageUsed: { $sum: "$fileSize" },
            },
          },
          {
            $project: {
              _id: 0,
              totalDocuments: { $subtract: ["$totalDocuments", "$archivedDocuments"] },
              archivedDocuments: 1,
              favouriteDocuments: 1,
              storageUsed: 1,
            },
          },
        ])
        : Promise.resolve([]),
      includeSummary
        ? Document.aggregate([
          { $match: { userId: new mongoose.Types.ObjectId(userId), isArchived: archived } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $project: { _id: 0, category: "$_id", count: 1 } },
        ])
        : Promise.resolve([]),
    ]);

    const response = { documents, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
    if (includeSummary) {
      response.summary = aggregates[0] || {
        totalDocuments: 0,
        archivedDocuments: 0,
        favouriteDocuments: 0,
        storageUsed: 0,
      };
      response.summary.categoryCounts = categoryCounts;
    }
    return ok(response);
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
