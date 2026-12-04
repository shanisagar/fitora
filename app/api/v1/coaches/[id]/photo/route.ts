import { db } from "@/lib/db";

/** Public coach photo. Content type is fixed to image/jpeg (uploads are validated as JPEG), nosniff is set globally. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const row = Number.isInteger(id) ? await db().prepare("SELECT photo FROM coaches WHERE id=? AND active=1 AND photo IS NOT NULL").get(id) : undefined;
  if (!row) return new Response("Not found", { status: 404 });
  const versioned = new URL(req.url).searchParams.has("v"); // the page adds ?v=<photo_v>, so a new upload changes the URL
  return new Response(new Uint8Array(Buffer.from(row.photo as string, "base64")), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=300" },
  });
}
