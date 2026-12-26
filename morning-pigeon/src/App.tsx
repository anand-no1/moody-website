import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  RotateCw,
} from 'lucide-react';
import { FloatingProps } from './components/FloatingProps';
import { HandwritingGallery } from './components/HandwritingGallery';
import { HeroNav } from './components/HeroNav';
import { InteractiveFinale } from './components/InteractiveFinale';
import { LetterSlidesCard } from './components/LetterSlidesCard';
import { PasswordGate } from './components/PasswordGate';
import { RibbonMarquee } from './components/RibbonMarquee';
import { SlideVisualCanvas } from './components/SlideVisualCanvas';
import { WaveDivider } from './components/WaveDivider';
import { MEMORY_SLIDES, type MemorySlide } from './data/anniversaryData';
import { LetterCanvas } from './three/LetterCanvas';
import { spawnSparks } from './utils/letterLogic';
import { musicPlayer } from './utils/musicPlayer';

const SECTION_IDS = ['hero', 'letter', 'handwriting', 'finale'];

export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [activeSlide, setActiveSlide] = useState<MemorySlide>(MEMORY_SLIDES[0]);
  const [musicOn, setMusicOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [envelopeThumb, setEnvelopeThumb] = useState<string>('');
  const [activeThumb, setActiveThumb] = useState<0 | 1>(0);
  const [flapOpen, setFlapOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Refs shared directly with the Three.js render loop (zero React re-renders per frame)
  const scrollYRef = useRef(0);
  const dragStateRef = useRef({ isDragging: false, velocity: 0 });
  const turntableAngleRef = useRef(0.22);
  const nudgeQueueRef = useRef(0);
  const flapOpenTargetRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const lastDragXRef = useRef(0);
  const lastDragTimeRef = useRef(0);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Sync flap open state to 3D envelope rig
  useEffect(() => {
    flapOpenTargetRef.current = flapOpen ? 1 : 0;
  }, [flapOpen]);

  // Set up Lenis smooth scroll + IntersectionObserver reveals once unlocked
  useEffect(() => {
    if (!unlocked) return;

    let rafId = 0;
    const onNativeScroll = () => {
      if (!lenisRef.current) {
        scrollYRef.current = window.scrollY;
      }
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    scrollYRef.current = window.scrollY;

    if (!reducedMotion) {
      const lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', (e: { scroll: number }) => {
        scrollYRef.current = e.scroll;
      });
      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.14 },
    );

    document.querySelectorAll('.reveal-block').forEach((el) => revealObserver.observe(el));

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onNativeScroll);
      revealObserver.disconnect();
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, [unlocked, reducedMotion]);

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => {
      musicPlayer.stop();
    };
  }, []);

  // Keep document title neutral while locked so the surprise stays hidden
  useEffect(() => {
    document.title = unlocked
      ? 'The Morning Pigeon — Anniversary Letter'
      : 'The Morning Pigeon — Daily Dispatch';
  }, [unlocked]);

  const handleUnlock = useCallback(() => {
    setUnlocked(true);
    window.scrollTo(0, 0);
    scrollYRef.current = 0;
    const started = musicPlayer.start();
    setMusicOn(started);
    // Gentle welcoming celebration spark bursts
    window.setTimeout(() => spawnSparks(window.innerWidth * 0.5, window.innerHeight * 0.42, 22), 260);
    window.setTimeout(() => spawnSparks(window.innerWidth * 0.3, window.innerHeight * 0.36, 16), 560);
    window.setTimeout(() => spawnSparks(window.innerWidth * 0.7, window.innerHeight * 0.38, 16), 860);
  }, []);

  const handleLock = useCallback(() => {
    musicPlayer.stop();
    setMusicOn(false);
    setUnlocked(false);
    setFlapOpen(false);
    window.scrollTo(0, 0);
    scrollYRef.current = 0;
  }, []);

  const handleToggleMusic = useCallback(() => {
    if (musicOn) {
      musicPlayer.stop();
      setMusicOn(false);
    } else {
      const started = musicPlayer.start();
      setMusicOn(started);
    }
  }, [musicOn]);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleNudge = useCallback((deltaRad: number) => {
    nudgeQueueRef.current += deltaRad;
  }, []);

  const handleSlideChange = useCallback(
    (slide: MemorySlide, _index: number, direction: 'next' | 'prev') => {
      setActiveSlide(slide);
      // Playfully sway/turn the 3D envelope slightly left or right with each slide tap
      nudgeQueueRef.current += direction === 'next' ? 0.42 : -0.42;
    },
    [],
  );

  const handleThumbSelect = (choice: 0 | 1) => {
    setActiveThumb(choice);
    if (choice === 0) {
      setFlapOpen((prev) => !prev);
      nudgeQueueRef.current += 0.15;
    } else {
      setFlapOpen(false);
      // Spin gently toward the back wax-seal side
      nudgeQueueRef.current += Math.PI;
    }
  };

  if (!unlocked) {
    return <PasswordGate onUnlock={handleUnlock} />;
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#F4A3B8]">
      {/* Fixed top navigation */}
      <HeroNav
        musicOn={musicOn}
        onToggleMusic={handleToggleMusic}
        onLock={handleLock}
        onJump={scrollToSection}
      />

      {/* Fixed full-screen transparent Three.js canvas (z: 6) */}
      <LetterCanvas
        sectionIds={SECTION_IDS}
        reducedMotion={reducedMotion}
        scrollYRef={scrollYRef}
        dragStateRef={dragStateRef}
        turntableAngleRef={turntableAngleRef}
        nudgeQueueRef={nudgeQueueRef}
        flapOpenTargetRef={flapOpenTargetRef}
        onThumbnailReady={setEnvelopeThumb}
      />

      <main>
        {/* SECTION 1 — HERO */}
        <section
          id="hero"
          className="story-section hero-section flex flex-col justify-between px-5 pb-7 pt-24 md:px-10 md:pb-10"
        >
          <div className="stage-bg stage-bg-hero" aria-hidden="true" />

          {/* Orbit Ring behind 3D envelope (z: 5) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[48%] z-[5] h-[calc(230*var(--u))] w-[calc(520*var(--u))] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-[#4A1B2C]/35 md:top-[50%] md:h-[calc(270*var(--u))] md:w-[calc(640*var(--u))]"
            style={{ transform: 'translate(-50%, -50%) rotate(-5deg)' }}
          />

          {/* Floating illustrated props (z: 5) */}
          <FloatingProps />

          {/* Hero Vertical Display Wordmark (left side, z: 7) */}
          <div className="anim-hero-blur pointer-events-none absolute left-[4%] top-1/2 z-[7] hidden -translate-y-1/2 lg:block">
            <h1 className="font-disp hero-vertical-word select-none text-[clamp(4.4rem,9.5vw,8.6rem)] leading-[0.86] text-[#4A1B2C]">
              One year.
            </h1>
          </div>

          {/* Mobile / Tablet compact Hero Title */}
          <div className="anim-hero-blur relative z-[7] lg:hidden">
            <p className="font-disp text-xs uppercase tracking-[0.2em] text-[#9A2E52]">
              An anniversary letter
            </p>
            <h1 className="font-disp text-[clamp(2.6rem,11vw,4rem)] leading-[0.94] text-[#4A1B2C]">
              One year of us.
            </h1>
          </div>

          {/* Right-side compact dedication blurb & thumbnail picker (z: 7) */}
          <aside className="anim-ui-fade relative z-[7] ml-auto hidden w-[260px] flex-col items-end gap-4 pt-12 text-right md:flex lg:pt-20">
            <p className="font-disp text-xs uppercase tracking-[0.18em] text-[#9A2E52]">
              For little Dum cutiepie
            </p>
            <p className="text-[15px] leading-relaxed text-[#4A1B2C]/90">
              This was never a news site. It’s twelve memories, three handwritten pages, and one rigged game — made for one person.
            </p>

            {/* Two Selectable Kumo-style Thumbnails */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleThumbSelect(0)}
                aria-pressed={activeThumb === 0}
                title="Peek inside the envelope"
                className={`flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 bg-[#FFF5F7] p-1 transition-transform duration-150 hover:scale-105 ${
                  activeThumb === 0
                    ? 'border-[#4A1B2C] shadow-[0_8px_20px_rgba(74,27,44,0.2)]'
                    : 'border-[#4A1B2C]/25 opacity-80'
                }`}
              >
                {envelopeThumb ? (
                  <img
                    src={envelopeThumb}
                    alt="3D wax-sealed letter thumbnail"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <MailOpen className="h-6 w-6 text-[#C9476E]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleThumbSelect(1)}
                aria-pressed={activeThumb === 1}
                aria-label="Turn envelope to the wax seal side"
                title="Turn to the wax seal side"
                className={`flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 bg-[#FFF5F7] p-2 transition-transform duration-150 hover:scale-105 ${
                  activeThumb === 1
                    ? 'border-[#4A1B2C] shadow-[0_8px_20px_rgba(74,27,44,0.2)]'
                    : 'border-[#4A1B2C]/25 opacity-85'
                }`}
              >
                <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
                  <path
                    d="M32 4 C40 2, 46 8, 52 12 C58 16, 61 24, 60 32 C59 40, 62 48, 54 54 C46 60, 38 59, 30 61 C22 63, 14 59, 9 51 C4 43, 6 35, 6 27 C6 19, 12 11, 20 8 C25 6, 28 5, 32 4 Z"
                    fill="#A82850"
                  />
                  <circle cx="32" cy="32" r="20" fill="#C22F57" stroke="#851736" strokeWidth="2.5" />
                  <path
                    d="M32 41 C23 33, 21 24, 27 21 C30 19, 32 22, 32 24 C32 22, 34 19, 37 21 C43 24, 41 33, 32 41 Z"
                    fill="#F4C77B"
                  />
                </svg>
              </button>
            </div>
          </aside>

          {/* Interactive Drag-to-Spin Handle on the orbit ring (z: 9) */}
          <div className="pointer-events-none absolute bottom-[22%] left-1/2 z-[9] -translate-x-1/2 md:bottom-[20%]">
            <button
              type="button"
              aria-label="Drag left or right to spin the 3D letter"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragStateRef.current.isDragging = true;
                dragStateRef.current.velocity = 0;
                lastDragXRef.current = e.clientX;
                lastDragTimeRef.current = performance.now();
                setDragging(true);
              }}
              onPointerMove={(e) => {
                if (!dragStateRef.current.isDragging) return;
                const now = performance.now();
                const dx = e.clientX - lastDragXRef.current;
                const dt = Math.max(0.008, (now - lastDragTimeRef.current) / 1000);
                turntableAngleRef.current += dx * 0.012;
                dragStateRef.current.velocity = (dx * 0.012) / dt;
                lastDragXRef.current = e.clientX;
                lastDragTimeRef.current = now;
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                dragStateRef.current.isDragging = false;
                setDragging(false);
              }}
              onPointerCancel={() => {
                dragStateRef.current.isDragging = false;
                setDragging(false);
              }}
              className={`font-disp pointer-events-auto inline-flex cursor-grab items-center gap-2 rounded-full bg-[#4A1B2C] px-4 py-2 text-xs text-white shadow-[0_8px_22px_rgba(74,27,44,0.28)] transition-transform duration-150 active:scale-95 active:cursor-grabbing ${
                dragging ? 'scale-105' : 'hover:scale-105'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Drag to spin</span>
            </button>
          </div>

          {/* Bottom Hero Control Bar (z: 7) */}
          <div className="anim-stepper-rise relative z-[7] flex flex-col items-center justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
            {/* Key Date / Counter Figure */}
            <div className="hidden sm:block">
              <p className="font-disp text-[clamp(2.2rem,4vw,3.4rem)] leading-none text-[#4A1B2C]">
                12 mo
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-[#6A2A40]">
                Since 12:00 AM • Yr 01
              </p>
            </div>

            {/* Quarter-turn Arrows + Peek Inside */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleNudge(-Math.PI / 2)}
                aria-label="Turn envelope left"
                className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#4A1B2C] bg-[#FFF5F7] text-[#4A1B2C] transition-transform hover:scale-105 active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setFlapOpen((prev) => !prev)}
                aria-pressed={flapOpen}
                className="font-disp inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-[#4A1B2C] bg-white px-5 text-sm text-[#4A1B2C] transition-transform hover:scale-105 active:scale-95"
              >
                <MailOpen className="h-4 w-4" aria-hidden="true" />
                <span>{flapOpen ? 'Seal flap' : 'Peek inside'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNudge(Math.PI / 2)}
                aria-label="Turn envelope right"
                className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-[#4A1B2C] shadow-[0_6px_18px_rgba(74,27,44,0.16)] transition-transform hover:scale-105 active:scale-95"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => scrollToSection('letter')}
              className="font-disp inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#4A1B2C] px-7 text-sm text-white shadow-[0_10px_26px_rgba(74,27,44,0.28)] transition-transform hover:scale-[1.04] active:scale-[0.97]"
            >
              <span>Open the letter</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* SECTION 2 — 12-SLIDE MEMORY LETTER & CURVED RIBBON MARQUEE */}
        <section
          id="letter"
          className="story-section section-mid flex items-center px-5 pb-28 pt-52 transition-colors duration-700 md:px-14 md:pb-32 md:pt-56"
          style={{
            background: `radial-gradient(48% 58% at 78% 48%, ${activeSlide.accentInk}38 0%, transparent 72%), radial-gradient(44% 52% at 18% 72%, ${activeSlide.accentInk}22 0%, transparent 68%), ${activeSlide.accentBg}`,
          }}
        >
          {/* Interactive ambient color glow orbs reacting to each slide's palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div
              className="anim-ambient-a absolute left-[8%] top-[24%] h-72 w-72 rounded-full opacity-25 transition-colors duration-700"
              style={{
                background: `radial-gradient(circle, ${activeSlide.accentInk} 0%, transparent 70%)`,
              }}
            />
            <div
              className="anim-ambient-b absolute bottom-[14%] right-[12%] h-80 w-80 rounded-full opacity-20 transition-colors duration-700"
              style={{
                background: `radial-gradient(circle, ${activeSlide.accentInk} 0%, transparent 70%)`,
              }}
            />
          </div>

          {/* Interactive per-slide Canvas visualization (hearts, fireworks, constellations, petals, month ring) */}
          <SlideVisualCanvas
            mode={activeSlide.visualMode}
            accentColor={activeSlide.accentInk}
            reducedMotion={reducedMotion}
          />

          <RibbonMarquee reducedMotion={reducedMotion} />

          <div className="reveal-block w-full">
            <LetterSlidesCard
              onComplete={() => scrollToSection('handwriting')}
              onSlideChange={handleSlideChange}
            />
          </div>
        </section>

        {/* SECTION 3 — HANDWRITTEN PAGES & WAVE DIVIDER */}
        <section
          id="handwriting"
          className="story-section section-mid flex items-center justify-end px-5 pb-44 pt-24 md:px-14 md:pb-52 md:pt-28"
        >
          <div className="stage-bg stage-bg-s3" aria-hidden="true" />

          <div className="reveal-block w-full max-w-[600px]">
            <HandwritingGallery />
          </div>

          <WaveDivider />
        </section>

        {/* SECTION 4 — RPS GAME, DREAM DESTINATIONS & NOTE */}
        <section
          id="finale"
          className="story-section section-finale flex items-center px-5 pb-24 pt-36 md:px-14 md:pb-28 md:pt-44"
        >
          <div className="stage-bg stage-bg-s4" aria-hidden="true" />

          <div className="reveal-block w-full">
            <InteractiveFinale />
          </div>
        </section>
      </main>
    </div>
  );
}
