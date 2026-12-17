import { NextResponse } from "next/server";
import { requireAccount } from "@/lib/server/session";
import { DomainError } from "@/lib/server/errors";
import { listCertifications } from "@/lib/server/certifications";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { id: profileId } = await requireAccount();
    return NextResponse.json(await listCertifications(profileId), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Certifications unavailable", error);
    return NextResponse.json({ error: "Les certifications ne peuvent pas être chargées pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}
