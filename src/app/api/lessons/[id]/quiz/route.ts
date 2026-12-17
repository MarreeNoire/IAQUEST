import { NextResponse } from "next/server";
import { requireAccount } from "@/lib/server/session";
import { submitLessonQuiz } from "@/lib/server/lesson-quiz";
import { lessonQuizInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";

/** Corrige le questionnaire d'une leçon et valide l'étape si tout est juste. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: profileId } = await requireAccount();
    const { id } = await params;
    const parsed = lessonQuizInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    return NextResponse.json(await submitLessonQuiz(profileId, id, parsed.data.answers));
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Lesson quiz failed", error);
    return NextResponse.json({ error: "Ton questionnaire n’a pas pu être corrigé. Réessaie dans un instant." }, { status: 503 });
  }
}
