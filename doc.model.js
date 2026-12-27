
import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
    {
        // Document owner
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        // Basic information
        name: {
            type: String,
            required: true,
            trim: true
        },

        originalName: {
            type: String,
            required: true
        },
        ownerName: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        // Document organization
        category: {
            type: String,
            default: "Other",
            trim: true
        },

        tags: [{
            type: String,
            trim: true,
            lowercase: true
        }],

        // File information
        fileType: {
            type: String,
            enum: ["pdf", "image"],
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        documentUrl: {
            type: String,
            required: true
        },
        cloudinaryPublicId: {
            type: String,
            required: true
        },
        resourceType: {
            type: String,
            enum: ["image", "raw"],
            required: true
        },

        // PDF protection metadata
        isPasswordProtected: {
            type: Boolean,
            default: false
        },

        password: {
            type: String,
            default: null,
            select: false
        },

        // Additional information
        documentDate: {
            type: Date,
            default: null
        },

        expiryDate: {
            type: Date,
            default: null
        },

        issuer: {
            type: String,
            default: ""
        },

        notes: {
            type: String,
            default: ""
        },

        // Favorite and archive
        isFavorite: {
            type: Boolean,
            default: false
        },

        isArchived: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Search indexes
documentSchema.index({
    userId: 1,
    name: "text",
    description: "text",
    tags: "text",
    category: "text"
});

// Filtering indexes
documentSchema.index({ userId: 1, category: 1 });
documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ userId: 1, isFavorite: 1 });

const Document = mongoose.model("Document", documentSchema);

export default Document;
