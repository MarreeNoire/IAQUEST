import { cookies } from "next/headers";
import { site } from "@/config/site";
import { courses, curriculumLessonCount } from "@/content/curriculum";
import { LandingExperience, type LandingChapter } from "@/components/landing/LandingExperience";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";
import "./experience.css";

const chapters: LandingChapter[] = [
  {
    number: "02",
    kicker: "Le problème",
    title: "On oublie vite ce qu’on lit sur l’IA.",
    text: "Un article se lit une fois, puis il sort de la tête. Pour retenir, il faut essayer soi-même : écrire une demande, regarder ce qui marche et recommencer.",
  },
  {
    number: "03",
    kicker: "La solution",
    title: "Une carte, pas un sommaire.",
    text: "Sept parcours relient des leçons courtes. Tu lis, tu rédiges une consigne, tu reçois un retour : l’étape suivante s’ouvre.",
  },
  {
    number: "04",
    kicker: "Les fonctionnalités",
    title: "Chaque leçon te fait produire quelque chose.",
    text: "Pas de vidéo à regarder en accéléré : une explication, un exemple, une consigne à écrire et un corrigé à comparer.",
    points: [
      "Un exercice de rédaction à chaque étape",
      "Un retour immédiat sur la structure de ta consigne",
      "Des duels pour se mesurer sur le même sujet",
      "Des XP et des badges qui matérialisent la progression",
    ],
  },
  {
    number: "05",
    kicker: "La preuve",
    title: "Sept parcours, 89 leçons, aucune vidéo à subir.",
    text: "Le contenu est écrit pour IAMODE et vit dans l’application : chaque leçon est jouable, corrigée et rattachée à ta progression.",
    points: [
      "7 parcours thématiques, des bases aux agents",
      "89 leçons avec exercice et corrigé",
      "5 tentatives par jour, un compte pour progresser",
      "Une progression conservée d’une visite à l’autre",
    ],
  },
];

const steps = [
  { title: "Choisis un parcours", text: "La carte présente les sujets disponibles, du plus accessible au plus avancé." },
  { title: "Écris ta consigne", text: "Lis la leçon, regarde l’exemple, puis rédige ta réponse dans l’exercice." },
  { title: "Compare et avance", text: "Le retour et le corrigé montrent quoi retravailler ; l’étape suivante se débloque." },
];

const faq = [
  { question: "Faut-il un compte pour jouer ?", answer: "Oui. La connexion est obligatoire avant de commencer une leçon, pour que ta progression, tes XP et tes badges soient enregistrés sur ton compte." },
  { question: "Qui a préparé les cours ?", answer: "Ils ont été écrits pour IAMODE. Chaque leçon contient une explication, un exemple et un exercice avec son corrigé." },
  { question: "Comment avance-t-on ?", answer: "Choisis un parcours, lis une leçon puis réponds à l’exercice. Tu reçois un retour ; quand ta réponse atteint le seuil requis, la suite s’ouvre et tu gagnes des XP." },
  { question: "Est-ce qu’il faut déjà connaître l’IA ?", answer: "Non. Tu peux commencer par les bases, puis passer aux agents, aux API ou au code quand tu en as envie." },
  { question: "Quel parcours choisir en premier ?", answer: "Si tu découvres l’IA, commence par « Travailler avec un assistant IA ». Sinon, prends le sujet qui t’est utile en ce moment." },
];

export default async function Home() {
  let signedIn = false;
  try {
    signedIn = Boolean(await getAccount((await cookies()).get(SESSION_COOKIE)?.value));
  } catch {
    // La page d'accueil reste accessible si la base est indisponible.
  }
  return (
    <LandingExperience
      signedIn={signedIn}
      siteName={site.name}
      courseCount={courses.length}
      lessonCount={curriculumLessonCount}
      courses={courses.map((course) => ({
        slug: course.slug,
        title: course.title,
        description: course.description,
        lessons: course.lessonCount,
        duration: course.duration,
      }))}
      chapters={chapters}
      steps={steps}
      faq={faq}
    />
  );
}
