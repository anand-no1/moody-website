import { useEffect, useState } from 'react';
import { Check, Copy, Heart } from 'lucide-react';
import {
  DREAM_DESTINATIONS,
  RPS_MOVES,
} from '../data/anniversaryData';
import {
  formatNoteText,
  getTripReaction,
  hasNoteContent,
  playRps,
  spawnSparks,
  type NoteEntry,
  type RpsOutcome,
} from '../utils/letterLogic';

const NOTES_STORAGE_KEY = 'morningPigeonNotes';
const RPS_STORAGE_KEY = 'rps';

function readSavedNotes(): NoteEntry[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function InteractiveFinale() {
  const [rpsResult, setRpsResult] = useState<RpsOutcome | null>(() => {
    try {
      const saved = window.localStorage.getItem(RPS_STORAGE_KEY);
      if (saved !== null) {
        return playRps(Number(saved));
      }
    } catch {
      // Ignore storage access errors
    }
    return null;
  });

  const [selectedTrips, setSelectedTrips] = useState<string[]>([]);
  const [memory, setMemory] = useState('');
  const [thought, setThought] = useState('');
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const [fallbackCopyText, setFallbackCopyText] = useState('');
  const [savedNotes, setSavedNotes] = useState<NoteEntry[]>(() => readSavedNotes());

  useEffect(() => {
    setSavedNotes(readSavedNotes());
  }, []);

  const handlePlayRps = (moveIndex: number, clientX: number, clientY: number) => {
    if (rpsResult) return;
    const outcome = playRps(moveIndex);
    setRpsResult(outcome);
    spawnSparks(clientX, clientY, 20);
    try {
      window.localStorage.setItem(RPS_STORAGE_KEY, String(moveIndex));
    } catch {
      // Ignore
    }
  };

  const toggleTrip = (place: string, clientX: number, clientY: number) => {
    setSelectedTrips((prev) => {
      const exists = prev.includes(place);
      return exists ? prev.filter((item) => item !== place) : [...prev, place];
    });
    spawnSparks(clientX, clientY, 14);
  };

  const buildEntry = (): NoteEntry => ({
    memory: memory.trim(),
    thought: thought.trim(),
    trip: selectedTrips.join(', '),
    savedAt: new Date().toLocaleString(),
  });

  const handleSave = () => {
    const entry = buildEntry();
    if (!hasNoteContent(entry)) {
      setStatus('Leave a little something first. ♡');
      return;
    }
    const nextList = [...savedNotes, entry];
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(nextList));
      setSavedNotes(nextList);
      setStatus('Saved on this device ♡ Now copy it to send it to Anand.');
    } catch {
      setStatus('This browser could not save it. Use “Copy to send me” instead.');
    }
  };

  const handleCopy = async () => {
    const entry = buildEntry();
    if (!hasNoteContent(entry)) {
      setStatus('Add a memory or thought first.');
      return;
    }
    const text = formatNoteText(entry);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setFallbackCopyText('');
      setStatus('Copied ♡ Paste it into your chat with Anand.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setFallbackCopyText(text);
      setStatus('Select and copy the note below.');
    }
  };

  const tripReaction = getTripReaction(selectedTrips.length, DREAM_DESTINATIONS.length);

  return (
    <div className="relative z-[7] w-full max-w-[560px] xl:max-w-[610px] space-y-6">
      <div>
        <p className="font-disp mb-2 text-xs uppercase tracking-[0.18em] text-[#9A2E52]">
          Chapter 03 • Your turn
        </p>
        <h2 className="font-disp text-[clamp(2rem,4.6vw,3rem)] leading-[1.02] text-[#4A1B2C]">
          Beat me ✊
        </h2>
      </div>

      {/* 1. Playable Rigged RPS Card */}
      <div className="rounded-[26px] border-2 border-[#4A1B2C]/14 bg-[#FFF5F7] p-6 shadow-[0_18px_48px_rgba(74,27,44,0.14)] sm:p-7">
        <p className="mb-4 text-[15px] text-[#4A1B2C]/90">
          If you lose, I’m taking you on a trip together. One chance only 🤭
        </p>

        <div className="flex flex-wrap gap-2.5">
          {RPS_MOVES.map((move) => (
            <button
              key={move.index}
              type="button"
              disabled={Boolean(rpsResult)}
              onClick={(e) => handlePlayRps(move.index, e.clientX, e.clientY)}
              className="font-disp inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#4A1B2C] bg-white px-5 py-2.5 text-sm text-[#4A1B2C] transition-transform duration-150 hover:scale-[1.04] disabled:cursor-not-allowed disabled:opacity-55"
            >
              <span>{move.emoji}</span>
              <span>{move.label}</span>
            </button>
          ))}
        </div>

        {rpsResult && (
          <div className="mt-5 space-y-4 border-t border-[#4A1B2C]/12 pt-5">
            <p
              role="status"
              data-testid="rps-result"
              className="text-base font-bold text-[#B02148]"
            >
              {rpsResult.message}
            </p>

            {/* Trip Reward Card */}
            <div className="rounded-[18px] border border-[#C9476E]/30 bg-white px-5 py-4">
              <p className="font-disp text-lg text-[#4A1B2C]">
                📜 Trip unlocked ✈️
              </p>
              <p className="font-hand mt-1 text-base text-[#6A2A40]">
                “Looks like you lost, fair and square — which means I’m taking you on a trip together.” 🤍
              </p>
            </div>

            {/* Dream Destinations Multi-Select */}
            <div>
              <h3 className="font-disp text-xl text-[#4A1B2C]">
                My dream destinations 🌍
              </h3>
              <p className="mb-3 text-sm text-[#6A2A40]">Pick as many as you like.</p>
              <div className="flex flex-wrap gap-2.5">
                {DREAM_DESTINATIONS.map((place) => {
                  const isOn = selectedTrips.includes(place);
                  const shouldGlow = selectedTrips.length > 0 && !isOn;
                  const icon =
                    place === 'Paris' ? '🗼' : place === 'Goa' ? '🏖️' : '🌸';
                  return (
                    <button
                      key={place}
                      type="button"
                      aria-pressed={isOn}
                      onClick={(e) => toggleTrip(place, e.clientX, e.clientY)}
                      className={`font-disp inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-sm transition-all duration-150 ${
                        isOn
                          ? 'bg-[#4A1B2C] text-white shadow-md'
                          : 'border-2 border-[#4A1B2C]/30 bg-white text-[#4A1B2C] hover:border-[#4A1B2C]'
                      } ${shouldGlow ? 'anim-dest-glow' : ''}`}
                    >
                      <span>{icon}</span>
                      <span>{place}</span>
                    </button>
                  );
                })}
              </div>
              <p
                role="status"
                aria-live="polite"
                className="mt-3 min-h-[24px] text-sm font-bold text-[#C9476E]"
              >
                {tripReaction}
              </p>
              <p className="mt-1 text-sm text-[#4A1B2C]/85">
                Wherever it is, the best part would be the company. I genuinely admire you and value you 🥹💙
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. Leave a Note & Next Time Form */}
      <div className="rounded-[26px] border-2 border-[#4A1B2C]/14 bg-[#FFF5F7] p-6 shadow-[0_18px_48px_rgba(74,27,44,0.14)] sm:p-7">
        <h3 className="font-disp mb-1 text-2xl text-[#4A1B2C]">Your turn ✍️</h3>
        <p className="mb-4 text-sm leading-relaxed text-[#6A2A40]">
          A memory, a thought about me, a complaint, anything. Leave a little note, then copy it to send to Anand. Your saved draft stays on this device.
        </p>

        <div className="space-y-3">
          <div>
            <label htmlFor="note-memory" className="mb-1 block text-xs font-bold text-[#4A1B2C]">
              A memory
            </label>
            <textarea
              id="note-memory"
              value={memory}
              onChange={(e) => setMemory(e.target.value)}
              placeholder="A memory you still think about…"
              rows={3}
              className="w-full rounded-2xl border-2 border-[#4A1B2C]/18 bg-white px-4 py-3 text-sm text-[#4A1B2C] placeholder:text-[#6A2A40]/55 focus:border-[#C9476E] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="note-thought" className="mb-1 block text-xs font-bold text-[#4A1B2C]">
              What you think about me
            </label>
            <textarea
              id="note-thought"
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              placeholder="What you think about me…"
              rows={3}
              className="w-full rounded-2xl border-2 border-[#4A1B2C]/18 bg-white px-4 py-3 text-sm text-[#4A1B2C] placeholder:text-[#6A2A40]/55 focus:border-[#C9476E] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="font-disp inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#4A1B2C] px-6 py-2.5 text-sm text-white shadow-[0_6px_16px_rgba(74,27,44,0.2)] transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            Save for Anand
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="font-disp inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#4A1B2C] bg-white px-6 py-2.5 text-sm text-[#4A1B2C] transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? 'Copied!' : 'Copy to send me'}
          </button>
        </div>

        <p
          role="status"
          aria-live="polite"
          data-testid="note-status"
          className="mt-3 min-h-[22px] text-sm font-semibold text-[#9A2E52]"
        >
          {status}
        </p>

        {fallbackCopyText && (
          <textarea
            readOnly
            value={fallbackCopyText}
            aria-label="Copyable note text"
            rows={5}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-2 w-full rounded-xl border border-[#4A1B2C]/25 bg-white p-3 text-xs text-[#4A1B2C]"
          />
        )}

        {/* Saved Notes List */}
        {savedNotes.length > 0 && (
          <div className="mt-5 space-y-2.5 border-t border-[#4A1B2C]/12 pt-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6A2A40]">
              Saved on this device
            </p>
            {savedNotes.map((entry, idx) => (
              <pre
                key={`${entry.savedAt}-${idx}`}
                className="whitespace-pre-wrap rounded-2xl border border-[#4A1B2C]/12 bg-white p-4 font-sans text-xs leading-relaxed text-[#4A1B2C]/90"
              >
                {formatNoteText(entry)}
              </pre>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
