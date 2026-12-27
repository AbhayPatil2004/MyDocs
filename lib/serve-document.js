import { connectDB } from "@/lib/mongodb";
import Document from "@/models/doc.model";
import { downloadAssetById, resolveAssetId } from "@/lib/cloudinary";

export async function serveDocument(request, userId, documentId, disposition) {
  let phase = "database connection";
  try {
    await connectDB();
    phase = "document lookup";
    const document = await Document.findOne({ _id: documentId, userId })
      .select("+assetId +cloudinaryPublicId");
    if (!document) return Response.json({ error: "Document not found" }, { status: 404 });

    const range = request.headers.get("range");
    phase = "Cloudinary asset lookup";
    const assetId = await resolveAssetId(document);
    phase = "Cloudinary asset download";
    const upstream = await downloadAssetById(assetId, range);
    if (!upstream.ok && upstream.status !== 206) {
      console.error("Cloudinary asset download failed:", upstream.status);
      return Response.json(
        { error: `Cloudinary asset download failed (HTTP ${upstream.status})` },
        { status: 502 }
      );
    }

    phase = "file response";
    const safeName = document.originalName.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const responseHeaders = new Headers({
      "Content-Type": document.mimeType,
      "Content-Disposition": `${disposition}; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });

    for (const header of ["accept-ranges", "content-length", "content-range"]) {
      const value = upstream.headers.get(header);
      if (value) responseHeaders.set(header, value);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    const detail = error?.error?.message || error?.message;
    console.error(`Document file delivery failed during ${phase}:`, detail || error);
    return Response.json(
      {
        error: "Unable to retrieve document file",
        ...(process.env.NODE_ENV === "development"
          ? { phase, details: detail || "Unexpected server error" }
          : {}),
      },
      { status: 500 }
    );
  }
}
