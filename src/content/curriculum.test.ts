import assert from "node:assert/strict";
import test from "node:test";
import { courses, curriculumGeneratedAt, curriculumLessonCount } from "./curriculum";

test("l’index généré décrit les sept parcours et leurs 89 leçons", () => {
  assert.equal(courses.length, 7);
  assert.equal(curriculumLessonCount, 89);
  assert.equal(courses.reduce((total, course) => total + course.lessonCount, 0), curriculumLessonCount);
  assert.equal(new Set(courses.map((course) => course.slug)).size, courses.length);
  assert.ok(!Number.isNaN(Date.parse(curriculumGeneratedAt)), "generatedAt doit être une date valide");

  for (const course of courses) {
    assert.ok(course.slug.trim().length > 3, `slug invalide: ${course.slug}`);
    assert.ok(course.title.trim().length > 3, `${course.slug}: titre trop court`);
    assert.ok(course.description.trim().length > 30, `${course.slug}: description trop courte`);
    assert.ok(course.duration.trim().length > 2, `${course.slug}: durée manquante`);
    assert.ok(course.lessonCount > 0, `${course.slug}: aucune leçon`);
  }
});
