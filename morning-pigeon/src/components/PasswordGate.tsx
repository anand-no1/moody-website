import { useState, type FormEvent } from 'react';
import { NEWS_BLURBS } from '../data/anniversaryData';
import { isValidReaderCode } from '../utils/letterLogic';

interface PasswordGateProps {
  onUnlock: () => void;
}

export function PasswordGate({ onUnlock }: PasswordGateProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isValidReaderCode(code)) {
      setError('');
      setCode('');
      onUnlock();
    } else {
      setError('Invalid reader code. Please check your print issue and try again.');
      setShaking(false);
      window.setTimeout(() => setShaking(true), 10);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#F5F2EB] px-4 py-8 text-[#1A1A1A] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-[920px] border-x border-[#1A1A1A]/15 bg-[#FFFFFF] px-6 py-7 shadow-[0_8px_30px_rgba(0,0,0,0.06)] sm:px-12 sm:py-10">
        {/* Top Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A] pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B4B4B]">
          <span>Vol. 42 • Issue 118</span>
          <span>Saturday, December 26, 2026</span>
          <span>Weather: Mild, 19°C • Partly Cloudy</span>
        </div>

        {/* Classic Newspaper Masthead */}
        <header className="border-b-4 border-double border-[#1A1A1A] py-6 text-center">
          <p className="mb-1 text-[11px] uppercase tracking-[0.26em] text-[#666666]">
            Independent Daily • Local, Lifestyle &amp; Oddities
          </p>
          <h1
            className="text-[clamp(2.35rem,6.8vw,4.25rem)] font-bold leading-none tracking-tight text-[#111111]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            The Morning Pigeon
          </h1>
          <p className="mt-2 text-xs italic text-[#555555]">
            “Mostly reliable reporting on meetings, tea, and missed alarms.”
          </p>
        </header>

        {/* Simple Section Strip */}
        <nav
          aria-label="Newspaper sections"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-b border-[#1A1A1A]/25 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#333333]"
        >
          <span>Front Page</span>
          <span>Metro</span>
          <span>Kitchen Desk</span>
          <span>Weather</span>
          <span>Opinion</span>
          <span>Archive</span>
        </nav>

        {/* Main 2-Column Editorial Front Page */}
        <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Lead Story */}
          <article className="md:col-span-7 md:border-r md:border-[#1A1A1A]/20 md:pr-8">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#555555]">
              Metro • Staff Reporter
            </p>
            <h2
              className="mb-3 text-[clamp(1.6rem,3.2vw,2.2rem)] font-bold leading-tight text-[#111111]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Local cat attends morning meeting, contributes nothing to quarterly agenda
            </h2>
            <p
              className="mb-4 text-[15px] leading-relaxed text-[#333333]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              {NEWS_BLURBS[0]} Office staff reported that attendance briefly improved while everyone attempted to lure the visitor away from the printer tray.
            </p>
            <p className="border-t border-[#1A1A1A]/15 pt-3 text-xs leading-relaxed text-[#555555]">
              In related news, the breakroom mug labeled “Do Not Use” remains mysteriously absent for a fourth consecutive week. Facilities declined to open an inquiry.
            </p>
          </article>

          {/* Right Briefs Column */}
          <aside className="space-y-6 md:col-span-5">
            <article className="border-b border-[#1A1A1A]/15 pb-5">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#555555]">
                Kitchen Desk
              </p>
              <h3
                className="mb-1.5 text-lg font-bold leading-snug text-[#111111]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                Evening chai linked to noticeably better conversations
              </h3>
              <p className="text-sm leading-relaxed text-[#3D3D3D]">{NEWS_BLURBS[1]}</p>
            </article>

            <article>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#555555]">
                Opinion
              </p>
              <h3
                className="mb-1.5 text-lg font-bold leading-snug text-[#111111]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                “Five more minutes” forecast remains deeply unreliable
              </h3>
              <p className="text-sm leading-relaxed text-[#3D3D3D]">{NEWS_BLURBS[2]}</p>
            </article>
          </aside>
        </div>

        {/* Understated Subscriber / Archive Access Box */}
        <section
          aria-label="Reader code access"
          className={`mt-9 border-t-2 border-[#1A1A1A] bg-[#F8F6F1] px-5 py-6 sm:px-7 ${
            shaking ? 'anim-shake' : ''
          }`}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-sm">
              <h2
                className="text-base font-bold text-[#111111]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                Subscriber Archive
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#555555]">
                Have a reader code from a printed edition? Enter it below to view today’s full supplement.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
              noValidate
            >
              <div className="flex-1">
                <label htmlFor="reader-code-input" className="sr-only">
                  Reader code
                </label>
                <input
                  id="reader-code-input"
                  type="password"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter reader code"
                  autoComplete="off"
                  className="h-10 w-full border border-[#1A1A1A]/35 bg-white px-3.5 text-sm text-[#1A1A1A] placeholder:text-[#777777] focus:border-[#1A1A1A] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-10 shrink-0 cursor-pointer bg-[#1A1A1A] px-5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#333333]"
              >
                Unlock
              </button>
            </form>
          </div>

          <p
            role="status"
            aria-live="polite"
            className="mt-2.5 min-h-[18px] text-xs font-medium text-[#9B1C1C]"
          >
            {error}
          </p>
        </section>

        {/* Quiet Newspaper Footer */}
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#1A1A1A]/15 pt-4 text-[11px] text-[#666666]">
          <span>© 2026 The Morning Pigeon Daily Dispatch</span>
          <span>Published daily • No cookies required</span>
        </footer>
      </div>
    </main>
  );
}
