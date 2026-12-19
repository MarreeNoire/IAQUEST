import { cookies } from "next/headers";
import { site } from "@/config/site";
import { courses, curriculumLessonCount } from "@/content/curriculum";
import { LandingExperience, type LandingChapter } from "@/components/landing/LandingExperience";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";
import "./experience.css";

const courseCount = courses.length;
const onlyCourse = courseCount === 1 ? courses[0] : null;

const chapters: LandingChapter[] = [
  {
    number: "02",
    kicker: "Le problème",
    title: "Lire ne suffit pas.",
    text: "Tu lis un article sur l’IA, et trois jours plus tard il ne reste rien. Pour retenir, il faut t’y mettre : répondre, te tromper, recommencer.",
  },
  {
    number: "03",
    kicker: "La méthode",
    title: "Avance leçon par leçon.",
    text: "Ouvre un parcours, lis une leçon courte, réponds à 3 questions. Si tout est juste, passe à la suivante.",
  },
  {
    number: "04",
    kicker: "Dans l’application",
    title: "Réponds à un QCM à la fin de chaque leçon.",
    text: "Relis l’essentiel, regarde un exemple, puis coche tes réponses. La correction tombe tout de suite, avec une explication.",
    points: [
      "3 questions par leçon, corrigées tout de suite",
      "Une explication pour chaque réponse",
      "Affronte un autre joueur dans l’arène : un objectif, deux consignes, un score",
      "Gagne des XP, des badges et un certificat à la fin du parcours",
    ],
  },
  {
    number: "05",
    kicker: "Le programme",
    title: `${onlyCourse ? `Un parcours, ${onlyCourse.lessonCount} leçons, aucune vidéo.` : `${courseCount} parcours, ${curriculumLessonCount} leçons, aucune vidéo.`}`,
    text: "Tout est écrit pour IAMODE et reste dans l’application. Chaque leçon se termine par un QCM et compte dans ta progression.",
    points: [
      onlyCourse ? "1 parcours, des bases aux Projects, aux Skills et aux connecteurs" : `${courseCount} parcours, des bases aux agents`,
      `${curriculumLessonCount} leçons avec QCM`,
      "Un examen de 10 questions pour obtenir le certificat",
      "Ta progression est gardée d’une visite à l’autre",
    ],
  },
];

const steps = [
  { title: "Choisis une leçon", text: "Ouvre la carte et commence par la première leçon du parcours." },
  { title: "Lis l’essentiel", text: "Une explication courte, un exemple et les points à retenir." },
  { title: "Réponds aux 3 questions", text: "Autant d’essais que tu veux. Si tout est juste, la leçon suivante s’ouvre et tu gagnes des XP." },
];

const faq = [
  { question: "Faut-il un compte pour jouer ?", answer: "Oui. Connecte-toi avant de commencer une leçon : ta progression, tes XP et tes badges sont enregistrés sur ton compte." },
  { question: "Qui a préparé les cours ?", answer: "L’équipe IAMODE. Chaque leçon tient en une explication, un exemple et un QCM de 3 questions." },
  { question: "Comment avance-t-on ?", answer: "Choisis un parcours, lis la leçon, réponds aux 3 questions. Avec 3 bonnes réponses, débloque la suite et gagne des XP." },
  { question: "Est-ce qu’il faut déjà connaître l’IA ?", answer: "Non. Commence par Claude 101 : la première leçon part de zéro." },
  { question: "Y a-t-il un certificat ?", answer: "Oui. Termine les 13 leçons, passe l’examen de 10 questions et obtiens ta certification IAMODE avec au moins 80 % de bonnes réponses." },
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
