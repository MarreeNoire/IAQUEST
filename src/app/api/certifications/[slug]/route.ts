import { NextResponse } from "next/server";
import { requireAccount } from "@/lib/server/session";
import { DomainError } from "@/lib/server/errors";
import { getExam, submitCertification } from "@/lib/server/certifications";
import { certificationInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { id: profileId } = await requireAccount();
    const { slug } = await params;
    return NextResponse.json(await getExam(profileId, slug), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Certification exam unavailable", error);
    return NextResponse.json({ error: "L’examen de certification ne peut pas être chargé pour le moment." }, { status: 503 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { id: profileId } = await requireAccount();
    const { slug } = await params;
    const parsed = certificationInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });

    return NextResponse.json(await submitCertification(profileId, slug, parsed.data.answers), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Certification failed", error);
    return NextResponse.json({ error: "Ton examen ne peut pas être corrigé pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}
