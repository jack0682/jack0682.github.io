import { osLessons, osLessonsKo } from "#content";

function published(entries: typeof osLessons) {
  return entries
    .filter((lesson) => !lesson.draft)
    .sort(
      (a, b) =>
        (a.lessonNumber ?? 0) - (b.lessonNumber ?? 0) ||
        a.date.localeCompare(b.date) ||
        a.slug.localeCompare(b.slug),
    );
}

export const lessons = published(osLessons);
export const koreanLessons = published(osLessonsKo);

if (lessons.some(({ slug }) => slug === "ko")) {
  throw new Error("The OS lesson slug 'ko' is reserved for the Korean archive.");
}

// The language switch pairs sections by their position within a lesson.
for (const translation of koreanLessons) {
  const original = lessons.find(({ slug }) => slug === translation.slug);
  if (
    !original ||
    original.lessonNumber !== translation.lessonNumber ||
    original.date !== translation.date ||
    original.toc.length !== translation.toc.length
  ) {
    throw new Error(`Check the English lesson, number, date and sections for ${translation.permalink}`);
  }
}
