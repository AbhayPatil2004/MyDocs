import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    originalName: { type: String, required: true },
    ownerName: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Other", trim: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    fileType: { type: String, enum: ["PDF", "Image"], required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    storageKey: { type: String, required: true },
    cloudinaryPublicId: { type: String, select: false },
    assetId: { type: String, required: true, select: false },
    documentUrl: { type: String, required: true, select: false },
    resourceType: { type: String, enum: ["image", "raw"], required: true },
    isFavourite: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    documentDate: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

documentSchema.index({ userId: 1, name: "text", description: "text", tags: "text", category: "text", ownerName: "text" });
documentSchema.index({ userId: 1, category: 1 });
documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ userId: 1, isFavourite: 1 });

export default mongoose.models.Document || mongoose.model("Document", documentSchema);
