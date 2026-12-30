import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { TeX } from "@/components/mdx/TeX";
import { HeroReveal } from "@/components/motion/HeroReveal";
import { HeroChi } from "@/components/motion/HeroChi";
import { LivingOntology } from "@/components/motion/LivingOntology";
import { recentWriting, researchTracks, papers } from "@/lib/content";
import { toIsoDate } from "@/lib/format";
import { paperStatusLabel } from "@/lib/publication-status";
import { ONN_STATUS, SCC_STATUS, ULR_STATUS } from "@/lib/research-status";

export const metadata: Metadata = {
  openGraph: {
    type: "website",
    url: "/",
    title: "Jaehong Oh — Research",
    description:
      "Robotics engineering and independent research on learned structure, identifiability, relevance, and robot workflows by Jaehong Oh, RX Product Owner at ROBOTIS AI.",
    siteName: "Jaehong Oh — Research",
    locale: "en_GB",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "Jaehong Oh — Research",
      },
    ],
  },
};

export default function Home() {
  const recent = recentWriting.slice(0, 4);
  const tracks = researchTracks.filter((track) => track.status === "active").slice(0, 3);
  const onnPaper = papers.find((paper) => paper.slug === "onn-ortsf-2026");

  return (
    <Container width="wide">
      {/* ── hero: identity first ──────────────────────────── */}
      <section className="relative mt-12 sm:mt-20 md:mt-32 lg:grid lg:grid-cols-[minmax(0,44rem)_minmax(0,32rem)] lg:items-center lg:gap-14 xl:gap-20">
      <div className="relative max-w-[44rem]">
        {/* marginal χ — visible only on wide viewports, quiet.
            Tracks pointer position via HeroChi (suppressed under
            prefers-reduced-motion). */}
        <HeroChi />
        <HeroReveal>
          {[
            <div
              key="stripe"
              aria-hidden
              className="mb-8 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--color-subtle)]"
            >
              <span className="h-px w-10 bg-[var(--color-accent)]" />
              <span className="hidden sm:inline-block">
                <TeX expr={String.raw`R^{\ast}=\frac{1-\lVert P_L-P_I\rVert_{\mathrm{TV}}}{2}`} />
              </span>
              <span className="sm:hidden">Observer risk · Canon 24</span>
            </div>,
            <h1
              key="h1"
              className="font-display text-[clamp(2rem,8vw,5rem)] leading-[0.98] tracking-[-0.02em] text-[var(--color-ink)]"
            >
              Jaehong Oh.
            </h1>,
            <p
              key="eyebrow"
              className="mt-4 sci-eyebrow text-xs text-[var(--color-accent)]"
            >
              Robotics · AI · Mathematics
            </p>,
            <p
              key="body"
              className="mt-6 max-w-[38rem] text-base leading-relaxed text-[var(--color-muted)] sm:mt-8 sm:text-lg"
            >
              Robotics engineer, RX Product Owner at ROBOTIS AI, and independent
              researcher. I build robot workflows and study what learning forms,
              how that structure constrains responses, and what observations can
              identify. Current work connects learned structure, mathematical
              identifiability, and the origins of relevance and evaluation.
              Research results and their limits are recorded together.
            </p>,
            <div
              key="cta"
              className="mt-8 flex flex-col gap-4 text-sm font-medium sm:flex-row sm:flex-wrap sm:gap-5"
            >
              <Link
                href="/start/"
                className="group inline-flex min-h-11 items-center gap-2 border-b border-[var(--color-ink)] pb-0.5 text-[var(--color-ink)] transition hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                New here? Start here
                <span
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
              <Link
                href="/ulr/motivation/"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--color-muted)] transition hover:text-[var(--color-accent)]"
              >
                Why ULR? Motivation
              </Link>
              <Link
                href="/about/"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
              >
                About me
              </Link>
              <Link
                href="/research/"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
              >
                Research programme
              </Link>
              <Link
                href="/papers/"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
              >
                Papers
              </Link>
              <Link
                href="/bio/"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--color-muted)] transition hover:text-[var(--color-ink)]"
              >
                Bio
              </Link>
            </div>,
          ]}
        </HeroReveal>
      </div>

        {/* right column: living ontology graph (lg+ only) */}
        <div className="mt-16 hidden lg:mt-0 lg:block">
          <LivingOntology className="w-full" />
        </div>
      </section>

      {/* ── highlights ────────────────────────────────────── */}
      <section className="mt-16 border-t border-[var(--color-rule)] pt-8 sm:mt-24 sm:pt-10">
        <h2 className="mb-6 text-xs uppercase tracking-[0.22em] text-[var(--color-subtle)]">
          Highlights
        </h2>
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-subtle)]">
          Updated <time dateTime="2026-10-11">11 October 2026</time>
        </p>
        <p className="mb-6 max-w-[48rem] text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
          New research notes on{" "}
          <Link href="/journal/2026-10-11-learned-structure/" className="text-[var(--color-accent)] underline underline-offset-4">learned structure and identifiability</Link>
          {" "}and{" "}
          <Link href="/journal/2026-10-10-situation-understanding/" className="text-[var(--color-accent)] underline underline-offset-4">situation understanding and relevance</Link>.
          {" "}The personal{" "}
          <Link href="/journal/2026-10-08-robottransformation-preview/" className="text-[var(--color-accent)] underline underline-offset-4">RobotTransformation v0.1.0 simulation preview</Link>
          {" "}is public, with unresolved verification failures and no physical-deployment qualification.
        </p>
        <p className="max-w-[48rem] text-base leading-relaxed text-[var(--color-muted)] sm:text-lg">
          Current focus:{" "}
          <Link
            href={ULR_STATUS.statusHref ?? "/ulr/"}
            className="border-b border-[var(--color-accent)]/40 text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            Unified Latent Representation
          </Link>{" "}
          — <span className="text-[var(--color-ink)]">{ULR_STATUS.label}</span>.
          Canon 24 records an ontology verdict of <span className="text-[var(--color-ink)]">NO</span>:
          no additional neural-specific ULR object is currently established.
          Read the{" "}
          <Link href="/ulr/motivation/" className="border-b border-[var(--color-accent)]/40 text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]">
            founding Motivation and its mathematical self-corrections
          </Link>{" "}
          to see why that negative verdict sharpens rather than ends the programme.
          The{ " " }
          <Link href="/scc/" className="border-b border-[var(--color-accent)]/40 text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]">
            SCC programme
          </Link>{" "}is preserved as {SCC_STATUS.label.toLowerCase()}, and the original{ " " }
          <Link
            href="/onn/"
            className="border-b border-[var(--color-accent)]/40 text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
          >
            ONN + ORTSF programme
          </Link>
          {" "}is marked{ " " }
          <span className="text-[var(--color-ink)]">{ONN_STATUS.label}</span> after
          its strong higher-order claim was narrowed to a scoped boundary.
          {onnPaper && (
            <>
              {" "}Its original framing remains available as the{ " " }
            <Link
              href={onnPaper.permalink}
              className="border-b border-[var(--color-accent)]/40 text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
                {paperStatusLabel(onnPaper.status).toLowerCase()} {onnPaper.year} paper
            </Link>
            </>
          )}
          .
        </p>
      </section>

      {/* ── recent writing ────────────────────────────────── */}
      <section className="mt-16 border-t border-[var(--color-rule)] pt-8 sm:mt-24 sm:pt-10">
        <div className="mb-10 flex items-baseline justify-between">
          <h2 className="text-xs uppercase tracking-[0.22em] text-[var(--color-subtle)]">
            Recent writing
          </h2>
          <Link
            href="/journal/"
            className="text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            Research and engineering journal →
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-[var(--color-muted)]">No entries yet.</p>
        ) : (
          <ul className="divide-y divide-[var(--color-rule)]">
            {recent.map((item) => (
              <li key={item.permalink} className="py-5 md:py-6">
                <Link
                  href={item.permalink}
                  data-track={item.kind === "ulr" ? "ulr" : undefined}
                  className="group grid items-baseline gap-2 md:grid-cols-[6rem_1fr] md:gap-6"
                >
                  <time
                    dateTime={toIsoDate(item.date)}
                    className="font-mono text-[11px] tabular-nums tracking-[0.05em] text-[var(--color-subtle)] transition-colors group-hover:text-[var(--color-accent)]"
                  >
                    {toIsoDate(item.date)}
                  </time>
                  <div>
                    {item.kind === "os" && (
                      <p className="mb-1 font-mono text-xs text-[var(--color-muted)]">
                        {item.series}
                      </p>
                    )}
                    <h3 className="font-display text-lg leading-snug tracking-tight text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent)] md:text-xl">
                      {item.title}
                    </h3>
                    {item.summary && (
                      <p className="mt-1 max-w-[40rem] text-sm leading-relaxed text-[var(--color-muted)]">
                        {item.summary}
                      </p>
                    )}
                  </div>
                </Link>
                {item.kind === "os" && item.koreanLink && (
                  <Link
                    href={item.koreanLink}
                    hrefLang="ko"
                    className="mt-2 inline-block text-sm text-[var(--color-accent)] hover:underline md:ml-30"
                  >
                    Read in Korean →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── research programme ────────────────────────────── */}
      <section className="mt-16 border-t border-[var(--color-rule)] pt-8 sm:mt-24 sm:pt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-xs uppercase tracking-[0.22em] text-[var(--color-subtle)]">
            Research programme
          </h2>
          <Link
            href="/research/"
            className="text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            All threads →
          </Link>
        </div>
        <p className="mb-10 max-w-[38rem] text-sm leading-relaxed text-[var(--color-muted)]">
          Current work on learned structure, mathematical identifiability,
          relevance, and robot workflow engineering — with canonical claims,
          retractions, and open gates kept visibly separate.
        </p>

        {/* decorative formula row */}
        <div
          aria-hidden
          className="mb-10 select-none text-xs text-[var(--color-subtle)]"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <TeX expr={String.raw`(O,\mathcal{G},N)`} />
            <span className="opacity-60">·</span>
            <span className="hidden sm:inline-block">
              <TeX expr={String.raw`\mathrm{same\ function}\not\Rightarrow\mathrm{same\ raw\ geometry}`} />
            </span>
            <span className="font-mono sm:hidden">gauge-aware identity</span>
            <span className="opacity-60">·</span>
            <TeX expr={String.raw`\mathcal{B}\subsetneq\prod_{q\in Q}Y_q`} />
          </div>
          <div className="sci-axis-ticks mt-3 h-2 opacity-60" />
        </div>

        <ul className="grid gap-6 md:grid-cols-3">
          {tracks.map((track) => (
            <li key={track.slug}>
              <Link
                href={track.permalink}
                className="group block border-t border-[var(--color-rule)] pt-6"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--color-accent)]">
                  {track.statusLabel ?? track.status}
                </p>
                <h3 className="font-display mt-3 text-xl leading-tight tracking-tight text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent)]">
                  {track.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-muted)]">
                  {track.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
