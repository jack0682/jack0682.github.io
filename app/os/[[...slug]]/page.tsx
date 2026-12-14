import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { MDXContent } from "@/components/mdx/MDXContent";
import { Prose } from "@/components/mdx/Prose";
import { lessons } from "../lessons";

const series = "Operating Systems Foundations";
const intro = "Follow a pair of encoder readings from a CPU register to a running Linux process. Each lesson pairs a worked example with an experiment you can run on your own machine.";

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
    openGraph: { title, description, url, locale: "en_US", type: lesson ? "article" : "website" },
  };
}

function Archive() {
  const latest = lessons.at(-1);
  return (
    <Container className="max-w-[56rem] pt-12 pb-20 sm:pt-20">
      <header>
        <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-accent">
          <span aria-hidden className="h-px w-9 bg-current" /> LECTURE NOTES
        </p>
        <h1 className="mt-5 font-display text-[clamp(2.2rem,6.8vw,3.3rem)] leading-tight tracking-tight text-balance">
          {series}
        </h1>
        <p className="mt-5 max-w-[40rem] leading-8 text-muted sm:text-lg sm:leading-8">{intro}</p>
        {latest && (
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-accent">
            <Link className="hover:underline" href={lessons[0].permalink}>Start with lesson 1 →</Link>
            {lessons.length > 1 && <Link className="hover:underline" href={latest.permalink}>Latest lesson →</Link>}
          </div>
        )}
      </header>
      <section className="mt-12">
        <h2 className="mb-4 font-mono text-xs tracking-widest text-muted">
          LESSONS / {String(lessons.length).padStart(2, "0")}
        </h2>
        <ol className="divide-y divide-rule border-y border-rule">
          {lessons.map((lesson, i) => (
            <li key={lesson.slug}>
              <Link href={lesson.permalink} className="group flex items-baseline gap-4 py-6 sm:gap-7">
                <span className="shrink-0 font-display text-2xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 className="text-xl font-semibold leading-snug group-hover:text-accent">{lesson.title}</h3>
                    <time className="font-mono text-xs text-muted" dateTime={lesson.date}>{lesson.date.slice(0, 10)}</time>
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
  const index = await lessonIndex(params);
  if (index === null) return <Archive />;
  const lesson = lessons[index];
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <Container width="prose" className="pt-12 pb-20 [overflow-wrap:anywhere] sm:pt-20">
      <Link href="/os/" className="text-sm text-accent hover:underline">← {series}</Link>
      <header className="my-9">
        <p className="text-sm text-muted">Lesson {index + 1} of {lessons.length} · <time dateTime={lesson.date}>{lesson.date.slice(0, 10)}</time></p>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-snug tracking-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-4 leading-8 text-muted">{lesson.summary}</p>
      </header>
      {lesson.toc.length > 0 && (
        <details className="mb-10 border-y border-rule py-4">
          <summary className="cursor-pointer font-medium text-accent">In this lesson</summary>
          <ol className="mt-3 list-decimal pl-6 leading-9">
            {lesson.toc.map(({ title, url }) => (
              <li key={url}><a href={url} className="hover:text-accent">{title}</a></li>
            ))}
          </ol>
        </details>
      )}
      <Prose className="prose-img:my-0 prose-p:leading-[1.8] prose-li:leading-[1.75] [&_table]:block [&_table]:overflow-x-auto prose-headings:scroll-mt-24 [&_details]:border-b [&_details]:border-rule [&_summary]:cursor-pointer [&_summary]:py-4 [&_summary]:font-medium [&_summary]:text-ink [&_summary::marker]:text-accent [&_details_p]:mt-0 sm:text-[1.0625rem]">
        <MDXContent code={lesson.body} />
      </Prose>
      <nav aria-label="Lesson navigation" className="mt-14 flex flex-wrap justify-between gap-5 border-t border-rule pt-6 text-accent">
        {previous && <Link href={previous.permalink}>← Previous</Link>}
        <Link href="/os/">All lessons</Link>
        {next && <Link href={next.permalink}>Next →</Link>}
      </nav>
    </Container>
  );
}
