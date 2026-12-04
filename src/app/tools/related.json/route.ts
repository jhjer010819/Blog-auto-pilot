import { buildRelatedCatalog } from "@/lib/related";

export const dynamic = "force-static";

export function GET() {
  return Response.json(buildRelatedCatalog());
}
