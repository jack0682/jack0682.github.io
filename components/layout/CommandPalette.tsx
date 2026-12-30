"use client";

/* eslint-disable react-hooks/set-state-in-effect -- syncs palette open/query
   state from keyboard shortcuts and custom open events registered on mount. */

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import type MiniSearch from "minisearch";
import { cn } from "@/lib/cn";
import { tween } from "@/lib/motion";
import type { SearchItem } from "@/lib/content";

/**
 * Global command palette — opens with ⌘K / Ctrl+K from anywhere.
 *
 * Two modes:
 *   • empty query → grouped browse view of every search item.
 *   • non-empty query → MiniSearch full-text ranking across title,
 *     keywords, summary, and stripped MDX body, with a snippet
 *     preview showing the first matching window.
 *
 * Metadata is generated at build time in `.velite/search-meta.json`.
 * MiniSearch and stripped body text are fetched only after the palette
 * opens, keeping both out of the root route bundle.
 */
export function CommandPalette({ items }: { items: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SearchItem["kind"] | null>(null);
  const [searchRuntime, setSearchRuntime] = useState<SearchRuntime | null>(null);
  const [searchStatus, setSearchStatus] = useState<SearchStatus>("idle");
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  // Keyboard shortcut: ⌘K or Ctrl+K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Body-scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Reset query + filter when palette closes so reopening starts fresh.
  useEffect(() => {
    if (!open) {
      setQuery("");
      setKind(null);
    }
  }, [open]);

  // The palette opens immediately in browse mode. Full-text machinery is
  // then loaded in the background and cached for every later opening.
  useEffect(() => {
    if (!open || searchRuntime) return;
    let active = true;
    setSearchStatus("loading");
    void loadSearchRuntime(items)
      .then((runtime) => {
        if (!active) return;
        setSearchRuntime(runtime);
        setSearchStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setSearchStatus("error");
      });
    return () => {
      active = false;
    };
  }, [items, open, searchRuntime]);

  const allItems = searchRuntime?.items ?? items;
  const itemsById = useMemo(
    () => new Map(allItems.map((it) => [it.id, it])),
    [allItems],
  );

  // Available kind filters, in a stable order.
  const kinds = useMemo(() => {
    const order: SearchItem["kind"][] = ["ulr", "note", "paper", "journal", "os", "track"];
    const present = new Set(allItems.map((i) => i.kind));
    return order.filter((k) => present.has(k));
  }, [allItems]);

  // Grouped browse view (empty query), respecting the kind filter.
  const groups = useMemo(() => {
    const map = new Map<string, SearchItem[]>();
    for (const it of allItems) {
      if (kind && it.kind !== kind) continue;
      const bucket = map.get(it.group) ?? [];
      bucket.push(it);
      map.set(it.group, bucket);
    }
    return [...map.entries()].sort(([groupA, entriesA], [groupB, entriesB]) => {
      const rankDelta = browseGroupRank(groupA, entriesA) - browseGroupRank(groupB, entriesB);
      return rankDelta || groupA.localeCompare(groupB);
    });
  }, [allItems, kind]);

  // Ranked search view (non-empty query). MiniSearch returns best-first.
  const ranked = useMemo<RankedMatch[]>(() => {
    const trimmed = query.trim();
    if (!trimmed || !searchRuntime) return [];
    const results = searchRuntime.miniSearch.search(trimmed);
    const tokens = trimmed
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    return results
      .map((r) => {
        const it = itemsById.get(String(r.id));
        if (!it) return null;
        const body = searchRuntime.bodyIndex[it.id] ?? "";
        return { item: it, snippet: makeSnippet(body, tokens) };
      })
      .filter((r): r is RankedMatch => r !== null)
      .filter((r) => !kind || r.item.kind === kind);
  }, [query, searchRuntime, itemsById, kind]);

  const navigate = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  if (!mounted) return null;

  const isSearching = query.trim().length > 0;
  const isSearchLoading = isSearching && searchStatus !== "ready";
  const browseCount = groups.reduce((n, [, e]) => n + e.length, 0);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-[1100]"
          style={{ isolation: "isolate" }}
        >
          <motion.button
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={tween.quick}
          />
          <motion.div
            className={cn(
              "liquid-glass",
              // Mobile: panel anchors near the top so the input stays
              //   above the on-screen keyboard. `dvh` accounts for the
              //   browser chrome on iOS Safari.
              // Desktop (sm+): centred ~12vh from the top.
              "absolute left-1/2 top-[max(0.5rem,env(safe-area-inset-top))] sm:top-[12vh]",
              "w-[min(40rem,96vw)] -translate-x-1/2",
              "text-[var(--color-ink)]",
              "overflow-hidden rounded-sm",
            )}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={tween.quick}
          >
            <Command label="Global search" loop shouldFilter={false}>
              <div className="flex items-center gap-3 border-b border-[var(--color-rule)] px-5 py-4">
                <Search
                  size={16}
                  strokeWidth={1.5}
                  className="shrink-0 text-[var(--color-subtle)]"
                />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Search research, notes, papers, journal, OS lessons…"
                  className={cn(
                    "flex-1 bg-transparent text-base outline-none",
                    "placeholder:text-[var(--color-subtle)]",
                  )}
                />
                <kbd className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-subtle)] sm:inline-block">
                  Esc
                </kbd>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="sm:hidden text-[var(--color-subtle)]"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              {kinds.length > 1 && (
                <div className="flex flex-wrap gap-1 border-b border-[var(--color-rule)] px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setKind(null)}
                    className={cn(
                      "rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors",
                      kind === null
                        ? "bg-[var(--color-rule)]/50 text-[var(--color-accent)]"
                        : "text-[var(--color-subtle)] hover:text-[var(--color-ink)]",
                    )}
                  >
                    All
                  </button>
                  {kinds.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKind(k)}
                      className={cn(
                        "rounded-sm px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors",
                        kind === k
                          ? "bg-[var(--color-rule)]/50 text-[var(--color-accent)]"
                          : "text-[var(--color-subtle)] hover:text-[var(--color-ink)]",
                      )}
                    >
                      {KIND_TAB_LABEL[k]}
                    </button>
                  ))}
                </div>
              )}

              <Command.List className="max-h-[55dvh] overflow-y-auto overscroll-contain px-2 py-2 sm:max-h-[60vh]">
                {isSearching && searchStatus === "loading" && (
                  <Command.Empty className="px-4 py-8 text-center text-sm italic text-[var(--color-subtle)]">
                    Loading full-text index…
                  </Command.Empty>
                )}

                {isSearching && searchStatus === "error" && (
                  <Command.Empty className="px-4 py-8 text-center text-sm italic text-[var(--color-subtle)]">
                    Full-text search could not be loaded. Close and try again.
                  </Command.Empty>
                )}

                {isSearching && searchStatus === "ready" && ranked.length === 0 && (
                  <Command.Empty className="px-4 py-8 text-center text-sm italic text-[var(--color-subtle)]">
                    Nothing matches.
                  </Command.Empty>
                )}

                {!isSearching &&
                  groups.map(([group, entries]) => (
                    <Command.Group
                      key={group}
                      heading={group}
                      className={cn(
                        "[&_[cmdk-group-heading]]:sci-eyebrow",
                        "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2",
                        "[&_[cmdk-group-heading]]:text-[10px]",
                        "[&_[cmdk-group-heading]]:text-[var(--color-subtle)]",
                      )}
                    >
                      {entries.map((e) => (
                        <ItemRow
                          key={e.id}
                          item={e}
                          onSelect={() => navigate(e.permalink)}
                        />
                      ))}
                    </Command.Group>
                  ))}

                {isSearching &&
                  ranked.map(({ item, snippet }) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      snippet={snippet}
                      onSelect={() => navigate(item.permalink)}
                    />
                  ))}
              </Command.List>

              <div className="flex items-center justify-between border-t border-[var(--color-rule)] px-4 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-subtle)]">
                  ↑↓ navigate · ↵ open · esc close
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-subtle)]">
                  {isSearching
                    ? isSearchLoading
                      ? searchStatus === "error"
                        ? "search unavailable"
                        : "loading index…"
                      : `${ranked.length} match${ranked.length === 1 ? "" : "es"}`
                    : `${browseCount} ${kind ? "in " + KIND_TAB_LABEL[kind].toLowerCase() : "entries"}`}
                </p>
              </div>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

type SearchableDoc = {
  id: string;
  title: string;
  keywords: string;
  summary: string;
  body: string;
};

type SearchRuntime = {
  items: SearchItem[];
  miniSearch: MiniSearch<SearchableDoc>;
  bodyIndex: Record<string, string>;
};

type SearchStatus = "idle" | "loading" | "ready" | "error";

const BROWSE_KIND_RANK: Record<SearchItem["kind"], number> = {
  ulr: 0,
  track: 1,
  paper: 2,
  journal: 3,
  note: 4,
  os: 5,
};

function browseGroupRank(group: string, entries: SearchItem[]) {
  const base = Math.min(...entries.map((entry) => BROWSE_KIND_RANK[entry.kind]));
  return /archive|historical/i.test(group) ? 100 + base : base;
}

let searchRuntimePromise: Promise<SearchRuntime> | null = null;

/** Load and build the full-text runtime only after the first palette open.
 *  The promise is module-cached so route changes and later openings reuse it. */
function loadSearchRuntime(items: SearchItem[]): Promise<SearchRuntime> {
  if (searchRuntimePromise) return searchRuntimePromise;

  searchRuntimePromise = Promise.all([
    import("minisearch"),
    import("../../.velite/body-index.json"),
    import("../../.velite/os-search-ko.json"),
  ])
    .then(([miniSearchModule, bodyIndexModule, koreanModule]) => {
      const MiniSearchConstructor = miniSearchModule.default;
      const korean = koreanModule.default;
      const allItems = [...items, ...(korean.items as SearchItem[])];
      const bodyIndex: Record<string, string> = { ...bodyIndexModule.default, ...korean.bodies };
      const miniSearch = new MiniSearchConstructor<SearchableDoc>({
        idField: "id",
        fields: ["title", "keywords", "summary", "body"],
        storeFields: ["id"],
        searchOptions: {
          boost: { title: 6, keywords: 3, summary: 2 },
          prefix: true,
          fuzzy: 0.15,
          combineWith: "AND",
        },
      });
      miniSearch.addAll(
        allItems.map((item) => ({
          id: item.id,
          title: item.title,
          keywords: item.keywords.join(" "),
          summary: item.summary ?? "",
          body: bodyIndex[item.id] ?? "",
        })),
      );
      return { items: allItems, miniSearch, bodyIndex };
    })
    .catch((error) => {
      searchRuntimePromise = null;
      throw error;
    });

  return searchRuntimePromise;
}

type RankedMatch = { item: SearchItem; snippet: string | null };

/**
 * Build a ~140-char snippet centred on the first body token that
 * matches any query token. Returns null when no match window
 * exists in the body (e.g. when the hit is purely on title).
 */
function makeSnippet(body: string, tokens: string[]): string | null {
  if (!body || tokens.length === 0) return null;
  const lower = body.toLowerCase();
  let earliest = -1;
  for (const t of tokens) {
    const i = lower.indexOf(t);
    if (i !== -1 && (earliest === -1 || i < earliest)) earliest = i;
  }
  if (earliest === -1) return null;
  const start = Math.max(0, earliest - 60);
  const end = Math.min(body.length, earliest + 80);
  const slice = body.slice(start, end).trim();
  return (start > 0 ? "… " : "") + slice + (end < body.length ? " …" : "");
}

function ItemRow({
  item,
  snippet,
  onSelect,
}: {
  item: SearchItem;
  snippet?: string | null;
  onSelect: () => void;
}) {
  const secondary = snippet ?? item.summary;
  return (
    <Command.Item
      value={item.id}
      onSelect={onSelect}
      data-track={item.kind === "ulr" ? "ulr" : undefined}
      className={cn(
        "group flex cursor-pointer flex-col gap-0.5 rounded-[2px] px-3 py-2.5",
        "data-[selected=true]:bg-[var(--color-rule)]/50",
        "transition-colors",
      )}
    >
      <span className="flex items-baseline gap-3">
        <span className="flex-1 truncate font-display text-[15px] leading-tight text-[var(--color-ink)] group-data-[selected=true]:text-[var(--color-accent)]">
          {item.title}
        </span>
        <KindBadge kind={item.kind} />
      </span>
      {secondary && (
        <span className="line-clamp-2 text-[12px] leading-snug text-[var(--color-muted)]">
          {secondary}
        </span>
      )}
    </Command.Item>
  );
}

const KIND_TAB_LABEL: Record<SearchItem["kind"], string> = {
  ulr: "ULR",
  note: "Notes",
  paper: "Papers",
  journal: "Journal",
  os: "OS",
  track: "Tracks",
};

function KindBadge({ kind }: { kind: SearchItem["kind"] }) {
  const label = { ulr: "ULR", note: "note", paper: "paper", journal: "journal", track: "track", os: "OS" }[kind];
  return (
    <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--color-accent)]">
      {label}
    </span>
  );
}
