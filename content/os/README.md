# Operating Systems Foundations

Use one English MDX file per lesson. Choose a unique lowercase ASCII slug
and the study date in Korea. Start body sections at heading level two.
Set `lessonNumber` to the next positive integer in the current course.
The index and adjacent links follow these numbers, starting at 1, even
when multiple lessons share a date. Only the previous edition omits them.
Set `draft: true` to omit a lesson from the site. A future date does not
schedule publication. Files pushed to this repository are public.

```mdx
---
title: "How does a thread get CPU time?"
slug: scheduling
lessonNumber: 42
date: 2026-12-15
summary: "Follow a runnable thread from a wakeup to its first instruction."
draft: true
---

## Predict the next task
```

## Korean editions

Add an approved Korean edition in `ko/` with the same slug, lesson number, date and
level-two sections in the same order. Translate the title, summary,
explanations, image descriptions, captions and self-checks. Keep runnable code and
the shared illustrations in sync. The switch uses section order to
connect the two versions even when their headings differ.

The English address remains `/os/<slug>/`. Korean editions are served at
`/os/ko/<slug>/`. The slug `ko` is reserved. An English lesson can be
published before its translation, in which case it has no language switch.

## Figure captions

Use the same lesson and figure numbers in both editions, for example
**Figure 4.2** and its Korean equivalent. Describe the visual in `alt`. In the
visible `caption`, point to a detail and explain what the reader can infer
from it. Keep the caption outside the image so it follows the language switch.
