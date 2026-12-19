import { z } from "zod";

export const attemptInput = z.object({
  levelId: z.string().min(1).max(80),
  prompt: z.string().trim().min(1, "Écris une consigne avant de l’envoyer.").max(1200, "Ta consigne ne peut pas dépasser 1 200 caractères."),
});

export const lessonQuizInput = z.object({
  answers: z
    .array(z.object({
      questionId: z.string().trim().min(1).max(60),
      optionId: z.string().trim().min(1).max(40),
    }))
    .min(1, "Réponds à au moins une question avant de vérifier.")
    .max(6, "Ce questionnaire n’a pas autant de questions."),
});

export const certificationInput = z.object({
  answers: z
    .array(z.object({
      questionId: z.string().trim().min(1).max(40),
      optionId: z.string().trim().min(1).max(40),
    }))
    .min(1, "Réponds à au moins une question avant de vérifier.")
    .max(12, "Cet examen n’a pas autant de questions."),
});

export const createDuelInput = z.object({
  objective: z.string().trim().min(12).max(280),
  prompt: z.string().trim().min(1).max(1200),
});

export const joinDuelInput = z.object({ code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{5}$/), prompt: z.string().trim().min(1).max(1200) });

export const credentialsInput = z.object({
  email: z.string().trim().toLowerCase().min(5).max(254).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Adresse e-mail invalide."),
  password: z.string().min(10, "Le mot de passe doit contenir au moins 10 caractères.").max(200, "Le mot de passe est trop long."),
});

export const handleInput = z.object({
  handle: z
    .string()
    .trim()
    .min(3, "Le pseudo doit contenir au moins 3 caractères.")
    .max(24, "Le pseudo ne peut pas dépasser 24 caractères.")
    .regex(/^[\p{L}\p{N} _.-]+$/u, "Le pseudo ne contient que des lettres, des chiffres, des espaces, des tirets et des points."),
});

export class RequestBodyError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export async function readJson(request: Request) {
  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > 16_000) throw new RequestBodyError("La requête est trop volumineuse.", 413);
  try { return JSON.parse(text) as unknown; }
  catch { throw new RequestBodyError("Le contenu envoyé n’est pas un JSON valide.", 400); }
}

export function validationMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Vérifie les informations envoyées.";
}
