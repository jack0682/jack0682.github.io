import type { MetadataRoute } from "next";

export const dynamic = "force-static";

import {
  allNotes,
  allTags,
  papers,
  journalEntries,
  researchTracks,
  onnAllDocs,
  ulrAllDocs,
  equationsBySource,
} from "@/lib/content";
import { lessons, koreanLessons } from "@/app/os/lessons";
import { SITE_URL as BASE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    ...["/start/", "/about/", "/bio/", "/notes/", "/papers/", "/journal/", "/research/", "/ulr/", "/scc/", "/scc/changelog/", "/onn/", "/refs/", "/refs/theorems/", "/refs/claims/", "/refs/open-problems/", "/refs/equations/", "/scc/dag/", "/bookmarks/"].map(
      (path) => ({
        url: `${BASE_URL}${path}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }),
    ),
    {
      url: `${BASE_URL}/tags/`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    },
  ];

  const notePages: MetadataRoute.Sitemap = allNotes.map((note) => ({
    url: `${BASE_URL}/notes/part-${note.part}/${note.slug}/`,
    lastModified: note.updated,
    priority: 0.7,
  }));

  const tagPages: MetadataRoute.Sitemap = allTags.map((tag) => ({
    url: `${BASE_URL}/tags/${tag}/`,
    priority: 0.4,
  }));

  const partIndexPages: MetadataRoute.Sitemap = Array.from(
    new Set(allNotes.map((n) => n.part))
  ).map((part) => ({
    url: `${BASE_URL}/notes/part-${part}/`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const paperPages: MetadataRoute.Sitemap = papers.map((paper) => ({
    url: `${BASE_URL}${paper.permalink}`,
    lastModified: paper.updated ?? paper.date,
    priority: 0.9,
  }));

  const journalPages: MetadataRoute.Sitemap = journalEntries.map((entry) => ({
    url: `${BASE_URL}${entry.permalink}`,
    lastModified: entry.updated ?? entry.date,
    priority: 0.6,
  }));

  const researchPages: MetadataRoute.Sitemap = researchTracks.map((track) => ({
    url: `${BASE_URL}${track.permalink}`,
    lastModified: track.updated ?? track.date,
    priority: 0.7,
  }));

  const onnPages: MetadataRoute.Sitemap = onnAllDocs.map((doc) => ({
    url: `${BASE_URL}${doc.permalink}`,
    lastModified: doc.updated,
    priority: 0.7,
  }));

  const ulrPages: MetadataRoute.Sitemap = ulrAllDocs.map((doc) => ({
    url: `${BASE_URL}${doc.permalink}`,
    lastModified: doc.updated ?? doc.date,
    priority: doc.status === "canonical" ? 0.9 : 0.8,
  }));

  const equationPages: MetadataRoute.Sitemap = equationsBySource().map((g) => ({
    url: `${BASE_URL}/refs/equations/${g.slug}/`,
    priority: 0.5,
  }));

  return [
    ...staticPages,
    { url: `${BASE_URL}/os/`, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/os/ko/`, changeFrequency: "daily", priority: 0.8 },
    ...[...lessons, ...koreanLessons].map(({ permalink, date }) => ({
      url: `${BASE_URL}${permalink}`,
      lastModified: date,
      priority: 0.7,
    })),
    ...notePages,
    ...tagPages,
    ...partIndexPages,
    ...paperPages,
    ...journalPages,
    ...researchPages,
    ...onnPages,
    ...ulrPages,
    ...equationPages,
  ];
}
