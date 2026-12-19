import { cookies } from "next/headers";
import { site } from "@/config/site";
import { courses, curriculumLessonCount } from "@/content/curriculum";
import { LandingExperience, type LandingChapter } from "@/components/landing/LandingExperience";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";
import "./experience.css";

const courseCount = courses.length;

const chapters: LandingChapter[] = [
  {
    number: "02",
    kicker: "Le problème",
    title: "On oublie vite ce qu’on lit sur l’IA.",
    text: "Un article se lit une fois, puis il sort de la tête. Pour retenir, il faut s’exercer : répondre, se tromper, recommencer.",
  },
  {
    number: "03",
    kicker: "La solution",
    title: "Une carte, pas un sommaire.",
    text: "Chaque parcours regroupe des leçons courtes. Tu lis une leçon, tu réponds à un QCM de 3 questions, puis l’étape suivante s’ouvre.",
  },
  {
    number: "04",
    kicker: "Les fonctionnalités",
    title: "À la fin de chaque leçon, un QCM de 3 questions.",
    text: "Une explication courte, un exemple, puis 3 questions pour vérifier que tu as compris. La correction s’affiche tout de suite.",
    points: [
      "3 questions par leçon, corrigées immédiatement",
      "Une explication pour chaque réponse",
      "Des duels dans l’arène : un objectif, deux consignes, un score",
      "Des XP, des badges et un certificat à la fin du parcours",
    ],
  },
  {
    number: "05",
    kicker: "La preuve",
    title: `${courseCount === 1 ? "Un parcours" : `${courseCount} parcours`}, ${curriculumLessonCount} leçons, aucune vidéo à subir.`,
    text: "Le contenu est écrit pour IAMODE et vit dans l’application : chaque leçon se termine par un QCM corrigé et compte dans ta progression.",
    points: [
      `${courseCount === 1 ? "1 parcours" : `${courseCount} parcours thématiques`}, des bases aux agents`,
      `${curriculumLessonCount} leçons avec QCM`,
      "Un examen de 10 questions pour obtenir le certificat",
      "Une progression conservée d’une visite à l’autre",
    ],
  },
];

const steps = [
  { title: "Choisis un parcours", text: "La carte présente les leçons du parcours, dans l’ordre." },
  { title: "Lis la leçon", text: "Une explication courte, un exemple et les points à retenir." },
  { title: "Réponds au QCM", text: "3 questions par leçon, autant d’essais que tu veux. Quand toutes les réponses sont bonnes, l’étape suivante s’ouvre et tu gagnes des XP." },
];

const faq = [
  { question: "Faut-il un compte pour jouer ?", answer: "Oui. La connexion est obligatoire avant de commencer une leçon, pour que ta progression, tes XP et tes badges soient enregistrés sur ton compte." },
  { question: "Qui a préparé les cours ?", answer: "Ils ont été écrits pour IAMODE. Chaque leçon contient une explication, un exemple et un QCM de 3 questions." },
  { question: "Comment avance-t-on ?", answer: "Choisis un parcours, lis une leçon puis réponds aux 3 questions du QCM. Quand toutes les réponses sont bonnes, la suite s’ouvre et tu gagnes des XP." },
  { question: "Est-ce qu’il faut déjà connaître l’IA ?", answer: "Non. Le parcours Claude 101 commence par les bases, sans rien supposer." },
  { question: "Y a-t-il un certificat ?", answer: "Oui. Quand tu as terminé toutes les leçons d’un parcours, tu passes un examen de 10 questions. À partir de 80 % de bonnes réponses, tu reçois ta certification IAMODE." },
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
