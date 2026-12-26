import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Sparkles } from 'lucide-react';
import {
  KEEPSAKE_PROMISES,
  MEMORY_SLIDES,
  STORY_PARAGRAPHS,
  type MemorySlide,
} from '../data/anniversaryData';
import { formatYearTwoCountdown, spawnSparks } from '../utils/letterLogic';

interface LetterSlidesCardProps {
  onComplete?: () => void;
  onSlideChange?: (slide: MemorySlide, index: number, direction: 'next' | 'prev') => void;
}

export function LetterSlidesCard({ onComplete, onSlideChange }: LetterSlidesCardProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [revealed, setRevealed] = useState(false);
  const [openPromiseId, setOpenPromiseId] = useState<string>(KEEPSAKE_PROMISES[0].id);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const touchStartX = useRef<number | null>(null);

  const slide = MEMORY_SLIDES[index];
  const isLast = index === MEMORY_SLIDES.length - 1;
  const activePromise =
    KEEPSAKE_PROMISES.find((p) => p.id === openPromiseId) ?? KEEPSAKE_PROMISES[0];

  useEffect(() => {
    onSlideChange?.(slide, index, direction);
  }, [slide, index, direction, onSlideChange]);

  useEffect(() => {
    if (!isLast) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, [isLast]);

  const goTo = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx === index) return;
    if (nextIdx >= MEMORY_SLIDES.length) {
      onComplete?.();
      return;
    }
    const nextDir: 'next' | 'prev' = nextIdx > index ? 'next' : 'prev';
    setDirection(nextDir);
    setIndex(nextIdx);
    setRevealed(false);

    if (MEMORY_SLIDES[nextIdx].triggerSparks && typeof window !== 'undefined') {
      spawnSparks(window.innerWidth * 0.35, window.innerHeight * 0.35, 22);
    }
  };

  const handleCardClick = (clientX: number, clientY: number) => {
    setRevealed(true);
    spawnSparks(clientX, clientY, 20);
  };

  const displayBody = isLast ? formatYearTwoCountdown(nowMs) : slide.body;
  const progressPct = ((index + 1) / MEMORY_SLIDES.length) * 100;

  return (
    <div className="relative z-[7] w-full max-w-[560px] xl:max-w-[610px]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p
          className="font-disp text-xs uppercase tracking-[0.18em] transition-colors duration-500"
          style={{ color: slide.accentInk }}
        >
          Chapter 01 • {slide.moodLabel}
        </p>
        <span
          className="rounded-full border px-3 py-1 text-xs font-bold transition-colors duration-500"
          style={{
            borderColor: `${slide.accentInk}66`,
            color: slide.accentInk,
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
          }}
        >
          #{String(index + 1).padStart(2, '0')} / {MEMORY_SLIDES.length}
        </span>
      </div>

      <h2 className="font-disp mb-5 text-[clamp(2rem,4.8vw,3.1rem)] leading-[1.02] text-[#FFF5F7]">
        Once upon a 12 AM…
      </h2>

      {/* Interactive Ruled Notebook Slide Card with Dynamic Per-Slide Color & Sway */}
      <article
        role="button"
        tabIndex={0}
        aria-label={`Memory slide ${index + 1} of ${MEMORY_SLIDES.length}. Tap to reveal a little secret.`}
        onClick={(e) => handleCardClick(e.clientX, e.clientY)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            handleCardClick(rect.left + rect.width / 2, rect.top + rect.height / 2);
          } else if (e.key === 'ArrowRight') {
            goTo(index + 1);
          } else if (e.key === 'ArrowLeft') {
            goTo(index - 1);
          }
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const dx = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(dx) > 55) {
            goTo(dx < 0 ? index + 1 : index - 1);
          }
        }}
        style={{
          borderColor: `${slide.accentInk}`,
          boxShadow: `0 26px 64px rgba(0, 0, 0, 0.28), 0 0 0 1px ${slide.accentInk}55`,
        }}
        className={`notebook-paper relative min-h-[360px] cursor-pointer select-none rounded-[26px] border-2 p-7 transition-transform duration-150 hover:scale-[1.008] sm:min-h-[390px] sm:p-9 ${
          direction === 'next' ? 'anim-slide-next' : 'anim-slide-prev'
        }`}
        key={index}
      >
        {/* Top corner badge showing current slide # & count */}
        <div
          aria-hidden="true"
          className="mb-4 flex items-center justify-between border-b pb-3"
          style={{ borderColor: `${slide.accentBg}28` }}
        >
          <span
            className="inline-block rounded-full px-3.5 py-1 text-xs font-bold text-white shadow-sm"
            style={{ backgroundColor: slide.accentBg }}
          >
            Slide {index + 1} of {MEMORY_SLIDES.length}
          </span>
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold"
            style={{ color: slide.accentBg }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Tap for secret
          </span>
        </div>

        <h3
          className="font-hand mb-3.5 text-[clamp(1.7rem,3.6vw,2.35rem)] font-bold leading-tight"
          style={{ color: slide.accentBg }}
        >
          {slide.title}
        </h3>

        <p className="font-hand text-[clamp(1.08rem,2vw,1.3rem)] leading-[1.6] text-[#2F1520]">
          {displayBody}
        </p>

        {/* Emotional Reflection Line */}
        <p
          className="anim-ui-fade mt-4 rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed italic"
          style={{
            backgroundColor: `${slide.accentBg}12`,
            color: slide.accentBg,
          }}
        >
          {slide.emotionLine}
        </p>

        {/* Hinglish Secret Reveal */}
        <div
          className="mt-5 border-t border-dashed pt-4"
          style={{ borderColor: `${slide.accentBg}55` }}
        >
          <p
            aria-live="polite"
            className={`font-hand inline-flex items-center gap-1.5 text-base sm:text-lg ${
              revealed ? 'font-bold' : 'italic opacity-80'
            }`}
            style={{ color: revealed ? slide.accentBg : '#5A3242' }}
          >
            <Heart
              className={`h-4 w-4 shrink-0 ${revealed ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{revealed ? slide.aside : 'Tap the page for a little secret'}</span>
          </p>
        </div>
      </article>

      {/* Slide Controls + Live Reading Counter + Progress Bar */}
      <div className="mt-5 flex items-center gap-4">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous slide"
          className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 bg-white/10 text-[#FFF5F7] transition-all duration-200 hover:scale-105 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
          style={{ borderColor: slide.accentInk }}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#FFF5F7]">
            <span data-testid="slide-counter">
              Slide {index + 1} of {MEMORY_SLIDES.length}
            </span>
            <span style={{ color: slide.accentInk }}>{Math.round(progressPct)}% read</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%`, backgroundColor: slide.accentInk }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label={isLast ? 'Go to handwritten pages' : 'Next slide'}
          className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full shadow-[0_8px_22px_rgba(0,0,0,0.22)] transition-all duration-200 hover:scale-105"
          style={{ backgroundColor: slide.accentInk, color: slide.accentBg }}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Clickable Color-Coded Slide Dots */}
      <div
        className="mt-4 flex flex-wrap items-center justify-center gap-2"
        role="tablist"
        aria-label="Jump to any slide"
      >
        {MEMORY_SLIDES.map((s, i) => {
          const active = i === index;
          return (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Slide ${i + 1}: ${s.title}`}
              onClick={() => goTo(i)}
              className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                active ? 'w-7' : 'w-2.5 opacity-55 hover:opacity-100'
              }`}
              style={{ backgroundColor: active ? slide.accentInk : s.accentInk }}
            />
          );
        })}
      </div>

      {/* Interactive Keepsake Promises Card */}
      <div className="mt-7 rounded-[22px] border border-white/18 bg-white/10 px-6 py-5 text-[#FFF5F7]">
        <p className="font-disp mb-3 text-sm" style={{ color: slide.accentInk }}>
          Four little truths from me
        </p>

        <div className="mb-3.5 flex flex-wrap gap-2">
          {KEEPSAKE_PROMISES.map((item) => {
            const active = item.id === activePromise.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={(e) => {
                  setOpenPromiseId(item.id);
                  spawnSparks(e.clientX, e.clientY, 10);
                }}
                className="cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: active ? slide.accentInk : 'rgba(255,255,255,0.12)',
                  color: active ? slide.accentBg : '#FFF5F7',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div key={activePromise.id} className="anim-ui-fade space-y-1">
          <p className="font-hand text-lg font-bold" style={{ color: slide.accentInk }}>
            {activePromise.title}
          </p>
          <p className="text-[14.5px] leading-relaxed text-[#FFF5F7]/92">
            {activePromise.message}
          </p>
        </div>

        <div className="mt-4 space-y-1.5 border-t border-white/15 pt-4 text-[13.5px] leading-relaxed text-[#FFF5F7]/85">
          {STORY_PARAGRAPHS.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
