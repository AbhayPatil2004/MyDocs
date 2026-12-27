import { authRequired, unauthorized } from "@/lib/auth";
import { serveDocument } from "@/lib/serve-document";

export async function GET(request, { params }) {
  const userId = authRequired(request);
  if (!userId) return unauthorized();

  const { id } = await params;
  return serveDocument(request, userId, id, "attachment");
}
