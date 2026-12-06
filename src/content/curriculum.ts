import index from "./curriculum-index.json";

export type CourseSummary = {
  slug: string;
  title: string;
  description: string;
  duration: string;
  lessonCount: number;
};

/**
 * Generated from Supabase by `npm run curriculum:sync`.
 * This file must never hold course text: Supabase is the editorial source and
 * PostgreSQL is the runtime mirror.
 */
export const courses: CourseSummary[] = index.courses;
export const curriculumLessonCount = index.lessonCount;
export const curriculumGeneratedAt = index.generatedAt;

const declaredLessonCount = courses.reduce((total, course) => total + course.lessonCount, 0);
if (courses.length !== index.courseCount || declaredLessonCount !== index.lessonCount) {
  throw new Error("L’index du curriculum est incohérent. Relance `npm run curriculum:sync`.");
}
