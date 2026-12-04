"use client";

import { useState, type CSSProperties } from "react";
import type { Locale } from "@/lib/i18n/config";

interface AboutWorkingBlockProps {
  locale: Locale;
}

interface Shard {
  id: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
}

const COPY: Record<
  Locale,
  { status: string; hint: string; mined: string; ariaLabel: string }
> = {
  en: {
    status: "Working...",
    hint: "Click the block to mine",
    mined: "Blocks mined",
    ariaLabel: "Mine block",
  },
  pt: {
    status: "Working...",
    hint: "Clique no bloco para quebrar",
    mined: "Blocos quebrados",
    ariaLabel: "Quebrar bloco",
  },
  es: {
    status: "Working...",
    hint: "Haz clic en el bloque para romper",
    mined: "Bloques rotos",
    ariaLabel: "Romper bloque",
  },
};

const HITS_TO_BREAK = 4;
const SHARD_COLORS = ["#0f766e", "#14b8a6", "#334155", "#64748b", "#0d5f59"];

export function AboutWorkingBlock({ locale }: AboutWorkingBlockProps) {
  const [hits, setHits] = useState(0);
  const [mined, setMined] = useState(0);
  const [hitTick, setHitTick] = useState(0);
  const [shards, setShards] = useState<Shard[]>([]);

  const text = COPY[locale];

  const spawnShards = (count: number) => {
    const now = Date.now();
    const batch: Shard[] = Array.from({ length: count }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.5;
      const dist = 36 + Math.random() * 44;
      return {
        id: now + idx + Math.random(),
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist - 10),
        size: 6 + Math.floor(Math.random() * 6),
        color: SHARD_COLORS[idx % SHARD_COLORS.length],
      };
    });
    setShards(batch);
  };

  const handleMineClick = () => {
    setHitTick((prev) => prev + 1);
    const nextHits = hits + 1;

    if (nextHits >= HITS_TO_BREAK) {
      spawnShards(12);
      setMined((prev) => prev + 1);
      setHits(0);
    } else {
      spawnShards(5);
      setHits(nextHits);
    }
  };

  return (
    <section
      aria-label={text.status}
      className="flex min-h-[52vh] flex-col items-center justify-center py-12 text-center"
    >
      <div className="relative flex items-center justify-center">
        {/* Flying square shards */}
        {shards.map((shard) => (
          <span
            key={shard.id}
            aria-hidden="true"
            className="animate-block-shard pointer-events-none absolute"
            style={
              {
                width: shard.size,
                height: shard.size,
                backgroundColor: shard.color,
                "--dx": `${shard.dx}px`,
                "--dy": `${shard.dy}px`,
              } as CSSProperties
            }
          />
        ))}

        {/* Clickable minimalist block */}
        <button
          key={hitTick}
          type="button"
          onClick={handleMineClick}
          aria-label={text.ariaLabel}
          className={`group relative h-24 w-24 cursor-pointer border-2 border-[var(--color-heading)] bg-[var(--color-primary)] shadow-[4px_4px_0px_var(--color-heading)] transition-colors hover:bg-[var(--color-primary-hover)] active:translate-y-0.5 ${
            hitTick > 0 ? "animate-block-hit" : ""
          }`}
        >
          {/* Subtle top pixel highlight */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-3 bg-white/15"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-3 bg-black/15"
          />

          {/* Progressive crack SVG overlay (stages 1, 2, 3) */}
          {hits > 0 && (
            <svg
              viewBox="0 0 96 96"
              fill="none"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="2.5"
              strokeLinecap="square"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {hits >= 1 && <path d="M48 48 L36 34 L28 38 M48 48 L60 56" />}
              {hits >= 2 && (
                <path d="M48 48 L64 30 L74 24 M48 48 L34 66 L24 72" />
              )}
              {hits >= 3 && (
                <path d="M36 34 L42 16 M60 56 L78 68 M34 66 L52 80 M28 38 L14 48" />
              )}
            </svg>
          )}
        </button>
      </div>

      <p className="mt-8 font-mono text-lg font-bold tracking-tight text-[var(--color-heading)]">
        {text.status}
      </p>
      <p className="mt-1.5 text-sm text-[var(--color-muted)]">{text.hint}</p>

      {mined > 0 && (
        <p className="mt-4 font-mono text-xs text-[var(--color-primary)]">
          {text.mined}: {mined}
        </p>
      )}
    </section>
  );
}
