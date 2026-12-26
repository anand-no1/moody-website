export const YEAR_TWO_TARGET_MS = new Date(2027, 0, 1, 0, 0, 0).getTime();

export interface RpsOutcome {
  userMove: number;
  userEmoji: string;
  anandMove: number;
  anandEmoji: string;
  message: string;
}

const RPS_EMOJIS = ['🪨', '📄', '✂️'] as const;

export function formatYearTwoCountdown(nowMs: number): string {
  const leftMinutes = Math.floor((YEAR_TWO_TARGET_MS - nowMs) / 60000);
  if (leftMinutes <= 0) {
    return 'Year two has begun 🎆';
  }
  const days = Math.floor(leftMinutes / 1440);
  const hours = Math.floor((leftMinutes / 60) % 24);
  const minutes = leftMinutes % 60;
  return `Begins in ${days} days, ${hours} hours and ${minutes} minutes.`;
}

/**
 * Playful rigged rock-paper-scissors matching the original Morning Pigeon letter:
 * Anand always picks (m + 1) % 3 so the recipient "owes" a trip together.
 */
export function playRps(userMoveRaw: number): RpsOutcome {
  const userMove = ((Math.floor(userMoveRaw) % 3) + 3) % 3;
  const anandMove = (userMove + 1) % 3;
  const userEmoji = RPS_EMOJIS[userMove];
  const anandEmoji = RPS_EMOJIS[anandMove];
  return {
    userMove,
    userEmoji,
    anandMove,
    anandEmoji,
    message: `You ${userEmoji}  vs  me ${anandEmoji}. I win 🤭 Did I mention I own this game?`,
  };
}

export function getTripReaction(selectedCount: number, totalCount: number): string {
  if (selectedCount <= 0) return '';
  if (selectedCount < totalCount) return 'Mm ye sab vi add krlo ✨';
  return 'All three? Best choice 🥹✈️';
}

export interface NoteEntry {
  memory: string;
  thought: string;
  trip: string;
  savedAt: string;
}

export function hasNoteContent(entry: Pick<NoteEntry, 'memory' | 'thought' | 'trip'>): boolean {
  return Boolean(entry.memory.trim() || entry.thought.trim() || entry.trip.trim());
}

export function formatNoteText(entry: NoteEntry): string {
  return `A little note for Anand ♡\n\nA memory:\n${entry.memory.trim() || '—'}\n\nWhat I think about you:\n${entry.thought.trim() || '—'}\n\nDream destination(s):\n${entry.trip.trim() || '—'}\n\n${entry.savedAt}`;
}

export function isValidReaderCode(input: string): boolean {
  return input.trim().toLowerCase() === 'letter';
}

/**
 * Triggers a playful burst of CSS spark dots at viewport coordinates (x, y).
 */
export function spawnSparks(x: number, y: number, count = 18): void {
  if (typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const palette = ['#ffd166', '#ff3fa4', '#3ee7ff', '#c9476e', '#ffffff'];
  const color = palette[Math.floor(Math.random() * palette.length)];

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const radius = 50 + Math.random() * 75;
    dot.className = 'spark-dot';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.backgroundColor = color;
    dot.style.boxShadow = `0 0 10px ${color}`;
    dot.style.setProperty('--dx', `${Math.cos(angle) * radius}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * radius + 28}px`);
    document.body.appendChild(dot);
    window.setTimeout(() => dot.remove(), 1100);
  }
}
