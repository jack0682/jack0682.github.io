"use client";

import type { MouseEvent } from "react";

type Props = {
  ko: boolean;
  href: string;
  sections?: string[];
};

export function LanguageSwitch({ ko, href, sections }: Props) {
  function linkCurrentSection(event: MouseEvent<HTMLAnchorElement>) {
    if (!sections) return;
    const link = event.currentTarget;
    const readingLine = link.getBoundingClientRect().bottom + 80;
    const headings = document.querySelectorAll("main article h2");
    let hash = "";
    for (let i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top > readingLine) break;
      hash = sections[i] ?? "";
    }
    link.href = href + hash;
  }

  return (
    <nav aria-label={ko ? "강의 언어" : "Lesson language"} className="inline-flex shrink-0 rounded-full border border-rule p-0.5 text-sm font-medium">
      {(["en", "ko"] as const).map((lang) => {
        const label = lang === "ko" ? "한국어" : "English";
        return (lang === "ko") === ko ? (
          <span key={lang} lang={lang} aria-current="page" className="rounded-full bg-accent px-3 py-1.5 text-[var(--color-bg)]">
            {label}
          </span>
        ) : (
          <a key={lang} lang={lang} hrefLang={lang} href={href} onClick={linkCurrentSection}
            className="rounded-full px-3 py-1.5 text-ink hover:bg-[var(--color-rule)]/50">
            {label}
          </a>
        );
      })}
    </nav>
  );
}
