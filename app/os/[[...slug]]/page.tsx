import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { MDXContent } from "@/components/mdx/MDXContent";
import { Prose } from "@/components/mdx/Prose";
import { lessons } from "../lessons";

const series = "오늘의 운영체제!";
const intro = "더블클릭으로 프로그램을 여는 순간부터 파일을 저장할 때까지, 운영체제가 하는 일을 하루에 한 가지 질문으로 살펴봅니다.";
const topics = [
  ["프로세스", "같은 프로그램을 두 번 열면 무엇이 달라질까?", "프로그램 실행, 프로세스, 시스템 호출"],
  ["CPU 스케줄링", "코어가 하나인데 어떻게 여러 앱이 동시에 돌아갈까?", "실행 상태, 문맥 교환, 스케줄링 정책"],
  ["동시성", "두 스레드가 각각 1을 더했는데 왜 1만 늘었을까?", "경쟁 상태, 잠금, 교착 상태"],
  ["가상 메모리", "서로 다른 프로그램이 같은 주소를 써도 괜찮을까?", "주소 공간, 페이지 테이블, 페이지 폴트"],
  ["파일 시스템", "저장 버튼을 누른 직후 전원이 꺼지면 파일은 남을까?", "파일 디스크립터, 페이지 캐시, 디스크 동기화"],
];

// The index is a valid static route even before the first lesson exists.
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ slug: [] }, ...lessons.map(({ slug }) => ({ slug: [slug] }))];
}

type Props = { params: Promise<{ slug?: string[] }> };

async function lessonIndex(params: Props["params"]) {
  const { slug } = await params;
  if (!slug?.length) return null;
  const index = lessons.findIndex((lesson) => lesson.slug === slug[0]);
  if (slug.length !== 1 || index < 0) notFound();
  return index;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const index = await lessonIndex(params);
  const lesson = index === null ? null : lessons[index];
  const title = lesson ? `${lesson.title} · ${series}` : series;
  const description = lesson?.summary ?? intro;
  const url = lesson?.permalink ?? "/os/";
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, locale: "ko_KR", type: lesson ? "article" : "website" },
  };
}

function Archive() {
  const latest = lessons.at(-1);
  return (
    <Container lang="ko" className="max-w-[56rem] break-keep pt-12 pb-20 [overflow-wrap:anywhere] sm:pt-20">
      <header>
        <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-accent">
          <span aria-hidden className="h-px w-9 bg-current" /> OS DAILY
        </p>
        <h1 className="mt-5 text-[clamp(2rem,7.6vw,3.75rem)] font-bold leading-tight tracking-[-0.055em]">
          오늘의 운영체제<span className="text-accent">!</span>
        </h1>
        <p className="mt-5 max-w-[35rem] leading-8 text-muted sm:text-lg sm:leading-8">{intro}</p>
      </header>

      {latest ? (
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold">전체 강의 · {lessons.length}강</h2>
            <Link className="text-sm text-accent hover:underline" href={lessons[0].permalink}>첫 강의부터 읽기 →</Link>
          </div>
          <ol reversed className="divide-y divide-rule border-y border-rule">
            {lessons.slice().reverse().map((lesson, i) => (
              <li key={lesson.slug}>
                <Link href={lesson.permalink} className="group block py-6">
                  <span className="text-sm font-medium text-accent">
                    {i === 0 && "최신 강의 · "}{lessons.length - i}강
                  </span>
                  <time className="ml-4 font-mono text-xs text-muted" dateTime={lesson.date}>{lesson.date.slice(0, 10)}</time>
                  <h3 className="mt-2 text-xl font-semibold group-hover:text-accent">{lesson.title}</h3>
                  <p className="mt-2 leading-7 text-muted">{lesson.summary}</p>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className="mt-8 border-l-2 border-accent pl-4 text-sm leading-6 text-muted">
          첫 강의를 준비하고 있습니다. 강의가 올라오면 이곳에서 최신 글과 지난 강의를 읽을 수 있어요.
        </p>
      )}

      <section className="mt-14">
        <h2 className="mb-5 text-xl font-semibold tracking-tight">다룰 주제</h2>
        <ol className="divide-y divide-rule border-y border-rule">
          {topics.map(([name, question, concepts], i) => (
            <li key={name}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-5 hover:text-accent sm:gap-6 [&::-webkit-details-marker]:hidden">
                  <span className="w-8 shrink-0 font-display text-2xl text-accent">0{i + 1}</span>
                  <span className="flex-1">
                    <span className="block font-semibold">{name}</span>
                    <span className="mt-1 block text-sm leading-6 text-muted sm:text-base">{question}</span>
                  </span>
                  <span aria-hidden className="text-xl font-light text-accent group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 pl-12 text-sm leading-6 text-accent sm:pl-14">{concepts}</p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  );
}

export default async function OsPage({ params }: Props) {
  const index = await lessonIndex(params);
  if (index === null) return <Archive />;
  const lesson = lessons[index];
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <Container width="prose" lang="ko" className="break-keep pt-12 pb-20 [overflow-wrap:anywhere] sm:pt-20">
      <Link href="/os/" className="text-sm text-accent hover:underline">← {series}</Link>
      <header className="my-9">
        <p className="text-sm text-muted">{index + 1}강 · <time dateTime={lesson.date}>{lesson.date.slice(0, 10)}</time></p>
        <h1 className="mt-3 text-3xl font-bold leading-snug tracking-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-4 leading-8 text-muted">{lesson.summary}</p>
      </header>
      {lesson.toc.length > 0 && (
        <details className="mb-10 border-y border-rule py-4">
          <summary className="cursor-pointer font-medium text-accent">강의 목차</summary>
          <ol className="mt-3 list-decimal pl-6 leading-9">
            {lesson.toc.map(({ title, url }) => (
              <li key={url}><a href={url} className="hover:text-accent">{title}</a></li>
            ))}
          </ol>
        </details>
      )}
      <Prose className="prose-p:leading-[1.95] prose-li:leading-[1.9] prose-headings:scroll-mt-24 sm:text-[1.0625rem]">
        <MDXContent code={lesson.body} />
      </Prose>
      <nav aria-label="강의 이동" className="mt-14 flex flex-wrap justify-between gap-5 border-t border-rule pt-6 text-accent">
        {previous && <Link href={previous.permalink}>← 이전 강의</Link>}
        <Link href="/os/">전체 강의</Link>
        {next && <Link href={next.permalink}>다음 강의 →</Link>}
      </nav>
    </Container>
  );
}
