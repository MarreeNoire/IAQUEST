import { writeFile } from "node:fs/promises";
import { config } from "dotenv";
import { getPublishedCurriculum } from "../src/lib/server/supabase-curriculum";
import { syncCurriculumMirror } from "../src/lib/server/curriculum-sync";

config();
config({ path: ".env.local", override: true });

const courses = await getPublishedCurriculum();
const report = await syncCurriculumMirror(courses);

const index = {
  generatedAt: new Date().toISOString(),
  courseCount: courses.length,
  lessonCount: report.lessons,
  courses: courses.map((course) => ({
    slug: course.id,
    title: course.title,
    description: course.description,
    duration: course.duration,
    lessonCount: course.lessons.length,
  })),
};

await writeFile("src/content/curriculum-index.json", `${JSON.stringify(index, null, 2)}\n`, "utf8");

console.log(
  `Curriculum synchronisé : ${report.territories} parcours, ${report.lessons} leçons. ` +
  `Archivés : ${report.archivedTerritories} parcours, ${report.archivedLevels} leçons.`,
);
