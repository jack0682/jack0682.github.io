import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { MDXContent } from "@/components/mdx/MDXContent";
import { ReadingLabels } from "@/components/mdx/ReadingLabels";
import { Prose } from "@/components/mdx/Prose";
import { LanguageSwitch } from "../LanguageSwitch";
import { lessons as englishLessons, koreanLessons } from "../lessons";

const editions = {
  en: {
    series: "Operating Systems Foundations",
    intro: "Follow a pair of encoder readings from a CPU register to a running Linux process. Each lesson pairs a worked example with an experiment you can run on your own machine.",
    archive: "/os/",
    lessons: englishLessons,
  },
  ko: {
    series: "운영체제 기초",
    intro: "바퀴가 얼마나 돌았는지 계산하는 짧은 코드로 시작합니다. CPU는 두 수를 어떻게 더할까요? 리눅스는 그 코드를 어떻게 실행할까요? 그림을 보며 한 단계씩 따라가고, 직접 코드를 실행해 답을 확인해 보세요.",
    archive: "/os/ko/",
    lessons: koreanLessons,
  },
};

const koreanControls = {
  lang: "ko",
  copyLink: "이 절의 링크 복사",
  copyCode: "코드 복사",
  copy: "복사",
  copied: "복사됨",
  open: "그림 크게 보기",
  zoomIn: "확대",
  zoomOut: "축소",
  reset: "확대 비율 초기화",
  fit: "화면에 맞추기",
  close: "전체 화면 닫기",
};

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    { slug: [] },
    { slug: ["ko"] },
    ...englishLessons.map(({ slug }) => ({ slug: [slug] })),
    ...koreanLessons.map(({ slug }) => ({ slug: ["ko", slug] })),
  ];
}

type Props = { params: Promise<{ slug?: string[] }> };

async function resolvePage(params: Props["params"]) {
  const { slug = [] } = await params;
  const ko = slug[0] === "ko";
  const current = ko ? editions.ko : editions.en;
  const other = ko ? editions.en : editions.ko;
  const parts = ko ? slug.slice(1) : slug;
  const index = current.lessons.findIndex((lesson) => lesson.slug === parts[0]);
  if (parts.length > 1 || (parts.length && index < 0)) notFound();
  const lesson = current.lessons[index];
  const peer = other.lessons.find((item) => item.slug === lesson?.slug);
  const alternate = lesson ? peer?.permalink : other.archive;
  return { ...current, ko, index, lesson, peer, alternate };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ko, lesson, alternate, series, intro, archive } = await resolvePage(params);
  const title = lesson ? `${lesson.title} · ${series}` : series;
  const description = lesson?.summary ?? intro;
  const url = lesson?.permalink ?? archive;
  const en = ko ? alternate : url;
  const languages = en && alternate ? { en, ko: ko ? url : alternate, "x-default": en } : undefined;
  return {
    title, description, alternates: { canonical: url, languages },
    openGraph: { title, description, url, locale: ko ? "ko_KR" : "en_US", type: lesson ? "article" : "website" },
  };
}

function displayDate(date: string, ko: boolean) {
  const iso = date.slice(0, 10);
  return ko ? iso.split("-").map(Number).join(". ") + "." : iso;
}

function lessonNumber(slug: string) {
  return englishLessons.findIndex((lesson) => lesson.slug === slug) + 1;
}

function Archive({ ko }: { ko: boolean }) {
  const { series, intro, lessons } = ko ? editions.ko : editions.en;
  const latest = lessons.at(-1);
  return (
    <Container lang={ko ? "ko" : "en"} className="max-w-[56rem] pt-10 pb-20 [&:lang(ko)]:break-keep sm:pt-16">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-3 font-mono text-xs tracking-widest text-accent">
            <span aria-hidden className="hidden h-px w-9 bg-current sm:block" /> {ko ? "강의 노트" : "LECTURE NOTES"}
          </p>
          <LanguageSwitch ko={ko} href={ko ? editions.en.archive : editions.ko.archive} />
        </div>
        <h1 className="mt-5 font-display text-[clamp(2.2rem,6.8vw,3.3rem)] leading-tight tracking-tight text-balance">
          {series}
        </h1>
        <p className="mt-5 max-w-[40rem] leading-8 text-muted sm:text-lg sm:leading-8">{intro}</p>
        {latest && (
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-accent">
            <Link className="hover:underline" href={lessons[0].permalink}>{ko ? `${lessonNumber(lessons[0].slug)}강부터 읽기` : "Start with lesson 1"} →</Link>
            {lessons.length > 1 && <Link className="hover:underline" href={latest.permalink}>{ko ? "최신 강의" : "Latest lesson"} →</Link>}
          </div>
        )}
      </header>
      <section className="mt-12">
        <h2 className="mb-4 font-mono text-xs tracking-widest text-muted">
          {ko ? `전체 강의 · 총 ${lessons.length}강` : `LESSONS / ${String(lessons.length).padStart(2, "0")}`}
        </h2>
        <ol className="divide-y divide-rule border-y border-rule">
          {lessons.map((lesson) => (
            <li key={lesson.slug}>
              <Link href={lesson.permalink} className="group flex items-baseline gap-4 py-6 sm:gap-7">
                <span className="shrink-0 font-display text-2xl text-accent">{String(lessonNumber(lesson.slug)).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 className="text-xl font-semibold leading-snug text-balance group-hover:text-accent">{lesson.title}</h3>
                    <time className="font-mono text-xs text-muted" dateTime={lesson.date}>{displayDate(lesson.date, ko)}</time>
                  </div>
                  <p className="mt-2 leading-7 text-muted">{lesson.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  );
}

export default async function OsPage({ params }: Props) {
  const { ko, index, lessons, lesson, peer, archive, series } = await resolvePage(params);
  if (!lesson) return <Archive ko={ko} />;
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const content = <MDXContent code={lesson.body} />;
  const all = ko ? "전체 강의" : "All lessons";

  return (
    <Container lang={ko ? "ko" : "en"} width="prose" className="pt-6 pb-20 [overflow-wrap:anywhere] [&:lang(ko)]:break-keep sm:pt-12">
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 flex items-center justify-between gap-2 border-b border-rule bg-[var(--color-bg)] py-2 sm:top-[calc(4rem+env(safe-area-inset-top))]">
        <Link href={archive} className="text-sm text-accent hover:underline">
          ← <span className="sm:hidden">{all}</span><span className="hidden sm:inline">{series}</span>
        </Link>
        {peer && <LanguageSwitch ko={ko} href={peer.permalink} sections={peer.toc.map(({ url }) => encodeURI(url))} />}
      </div>
      <header className="my-9">
        <p className="text-sm text-muted">
          {ko ? `총 ${englishLessons.length}강 중 ${lessonNumber(lesson.slug)}강` : `Lesson ${index + 1} of ${lessons.length}`} · <time dateTime={lesson.date}>{displayDate(lesson.date, ko)}</time>
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-snug tracking-tight text-balance sm:text-4xl">{lesson.title}</h1>
        <p className="mt-4 leading-8 text-muted">{lesson.summary}</p>
      </header>
      {lesson.toc.length > 0 && (
        <details className="mb-10 border-y border-rule py-4">
          <summary className="cursor-pointer font-medium text-accent">{ko ? "이 강의의 목차" : "In this lesson"}</summary>
          <ol className="mt-3 list-decimal pl-6 leading-9">
            {lesson.toc.map(({ title, url }) => (
              <li key={url}><a href={url} className="hover:text-accent">{title}</a></li>
            ))}
          </ol>
        </details>
      )}
      <Prose className="prose-img:my-0 [&_figcaption]:font-sans [&_figcaption]:text-sm [&_figcaption]:leading-6 [&_figcaption]:tracking-normal [&_figcaption]:text-pretty [&_figcaption_strong]:mr-1 prose-p:leading-[1.8] prose-li:leading-[1.75] [&_table]:block [&_table]:overflow-x-auto prose-headings:scroll-mt-24 [&_details]:border-b [&_details]:border-rule [&_summary]:cursor-pointer [&_summary]:py-4 [&_summary]:font-medium [&_summary]:text-ink [&_summary::marker]:text-accent [&_details_p]:mt-0 sm:text-[1.0625rem]">
        {ko ? <ReadingLabels value={koreanControls}>{content}</ReadingLabels> : content}
      </Prose>
      <nav aria-label={ko ? "강의 이동" : "Lesson navigation"} className="mt-14 flex flex-wrap justify-between gap-5 border-t border-rule pt-6 text-accent">
        {previous && <Link href={previous.permalink}>← {ko ? "이전 강의" : "Previous"}</Link>}
        <Link href={archive}>{all}</Link>
        {next && <Link href={next.permalink}>{ko ? "다음 강의" : "Next"} →</Link>}
      </nav>
    </Container>
  );
}
