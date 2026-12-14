import { osLessons } from "#content";

export const lessons = osLessons
  .filter((lesson) => !lesson.draft)
  .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
