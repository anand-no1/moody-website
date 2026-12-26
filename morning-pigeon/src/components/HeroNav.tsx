import { Lock, Volume2, VolumeX } from 'lucide-react';

interface HeroNavProps {
  musicOn: boolean;
  onToggleMusic: () => void;
  onLock: () => void;
  onJump: (sectionId: string) => void;
}

export function HeroNav({ musicOn, onToggleMusic, onLock, onJump }: HeroNavProps) {
  return (
    <header className="pointer-events-none fixed left-0 right-0 top-0 z-[8] flex items-center justify-between px-5 pt-4 md:px-10 md:pt-7">
      <a
        href="#hero"
        onClick={(e) => {
          e.preventDefault();
          onJump('hero');
        }}
        className="pointer-events-auto group inline-flex flex-col items-start focus:outline-none"
      >
        <span className="font-script text-[clamp(1.45rem,2.4vw,2rem)] leading-none text-[#4A1B2C]">
          Morning Pigeon
        </span>
        <svg
          viewBox="0 0 150 10"
          className="mt-0.5 h-2 w-28 text-[#C9476E] transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        >
          <path
            d="M3 6 Q 55 1, 100 7 T 147 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </a>

      <nav
        aria-label="Letter sections"
        className="pointer-events-auto hidden items-center gap-2 md:flex"
      >
        {[
          { id: 'letter', label: 'Letter' },
          { id: 'handwriting', label: 'Handwritten' },
          { id: 'finale', label: 'Play & Note' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onJump(item.id)}
            className="font-disp cursor-pointer rounded-full bg-white px-4 py-2 text-sm text-[#4A1B2C] shadow-[0_6px_18px_rgba(74,27,44,0.12)] transition-transform duration-150 hover:scale-[1.04] active:scale-[0.97]"
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMusic}
          aria-pressed={musicOn}
          aria-label={musicOn ? 'Mute music' : 'Play music'}
          className="font-disp inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4A1B2C] px-3.5 py-2 text-xs text-white shadow-[0_6px_18px_rgba(74,27,44,0.2)] transition-transform duration-150 hover:scale-[1.04] active:scale-[0.97] md:px-4 md:text-sm"
        >
          {musicOn ? (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{musicOn ? 'Music' : 'Muted'}</span>
        </button>

        <button
          type="button"
          onClick={onLock}
          aria-label="Lock letter"
          className="font-disp inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#4A1B2C] bg-white px-3.5 py-1.5 text-xs text-[#4A1B2C] transition-transform duration-150 hover:scale-[1.04] active:scale-[0.97] md:px-4 md:text-sm"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Lock</span>
        </button>
      </div>
    </header>
  );
}
