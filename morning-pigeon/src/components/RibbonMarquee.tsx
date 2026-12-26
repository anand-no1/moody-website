import { useEffect, useId, useRef } from 'react';

interface RibbonMarqueeProps {
  text?: string;
  reducedMotion: boolean;
}

export function RibbonMarquee({
  text = 'a year of little things  ♡  happy anniversary little dum  ♡  ',
  reducedMotion,
}: RibbonMarqueeProps) {
  const pathId = useId();
  const pathRef = useRef<SVGPathElement | null>(null);
  const tpRef = useRef<SVGTextPathElement | null>(null);
  const measureRef = useRef<SVGTextElement | null>(null);

  const repeats = 6;
  const repeatedText = text.repeat(repeats);

  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let offset = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const singleSpan = (measureRef.current?.getComputedTextLength() || 960) / repeats;
      offset -= 70 * dt;
      if (offset <= -singleSpan) {
        offset += singleSpan;
      }
      if (tpRef.current) {
        tpRef.current.setAttribute('startOffset', `${offset}px`);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, repeats]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-0 right-0 top-[-54px] z-[4] h-[220px] w-full overflow-visible"
    >
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <path
            id={pathId}
            ref={pathRef}
            d="M-260 70 C 120 30, 380 210, 760 190 S 1300 40, 1700 70"
            fill="none"
          />
        </defs>
        <use
          href={`#${pathId}`}
          stroke="#FFF5F7"
          strokeWidth="104"
          strokeLinecap="round"
          fill="none"
        />
        <text
          ref={measureRef}
          fill="#C9476E"
          className="font-disp"
          style={{ fontSize: '36px', letterSpacing: '-0.01em' }}
          dy="12"
        >
          <textPath ref={tpRef} href={`#${pathId}`} startOffset="0px">
            {repeatedText}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
