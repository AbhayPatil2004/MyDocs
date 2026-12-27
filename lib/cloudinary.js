import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadDocument(buffer, mimeType, originalName) {
  const isPdf = mimeType === "application/pdf";
  const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
  const extension = isPdf ? ".pdf" : "";

  return cloudinary.uploader.upload(dataUri, {
    folder: "mydocs",
    resource_type: isPdf ? "raw" : "image",
    public_id: `${Date.now()}-${originalName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-")}${extension}`,
    use_filename: false,
  });
}

export async function resolveAssetId(document) {
  if (document.assetId) return document.assetId;

  const publicId = document.storageKey || document.cloudinaryPublicId;
  if (!publicId) {
    throw new Error("Document is missing its Cloudinary public ID");
  }
  const preferredType = document.resourceType || (
    document.mimeType === "application/pdf" ? "raw" : "image"
  );
  const alternateType = preferredType === "raw" ? "image" : "raw";
  const publicIds = [publicId];
  if (document.mimeType === "application/pdf" && publicId.toLowerCase().endsWith(".pdf")) {
    publicIds.push(publicId.slice(0, -4));
  }
  const candidates = [
    { publicId: publicIds[0], resourceType: preferredType },
    { publicId: publicIds[0], resourceType: alternateType },
    ...publicIds.slice(1).flatMap((candidateId) => [
      { publicId: candidateId, resourceType: preferredType },
      { publicId: candidateId, resourceType: alternateType },
    ]),
  ];

  let resource;
  let resolved;
  let lastNotFound;
  for (const candidate of candidates) {
    try {
      resource = await cloudinary.api.resource(
        candidate.publicId,
        { resource_type: candidate.resourceType, type: "upload" }
      );
      resolved = candidate;
      break;
    } catch (error) {
      const status = error?.error?.http_code || error?.http_code;
      if (status !== 404) throw error;
      lastNotFound = error;
    }
  }

  if (!resource) throw lastNotFound || new Error("Cloudinary asset was not found");
  if (!resource.asset_id) {
    throw new Error("Cloudinary did not return an asset ID");
  }

  await document.constructor.updateOne(
    { _id: document._id, userId: document.userId },
    {
      $set: {
        assetId: resource.asset_id,
        storageKey: resolved.publicId,
        resourceType: resolved.resourceType,
      },
    }
  );
  return resource.asset_id;
}

export async function downloadAssetById(assetId, range) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary API credentials are not configured");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams = { asset_id: assetId, timestamp };
  const query = new URLSearchParams({
    ...signedParams,
    api_key: apiKey,
    signature: cloudinary.utils.api_sign_request(signedParams, apiSecret),
  });
  const headers = range ? { Range: range } : undefined;

  return fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/asset/download?${query}`,
    { headers, cache: "no-store" }
  );
}

export async function deleteDocument(publicId, resourceType) {
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType === "image" ? "image" : "raw",
    invalidate: true,
  });
}
