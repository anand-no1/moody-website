import test from 'node:test';
import assert from 'node:assert/strict';
import {
  YEAR_TWO_TARGET_MS,
  formatNoteText,
  formatYearTwoCountdown,
  getTripReaction,
  hasNoteContent,
  isValidReaderCode,
  playRps,
} from './letterLogic.ts';

test('isValidReaderCode accepts letter case-insensitively with whitespace', () => {
  assert.equal(isValidReaderCode('letter'), true);
  assert.equal(isValidReaderCode('  Letter  '), true);
  assert.equal(isValidReaderCode('LETTER'), true);
  assert.equal(isValidReaderCode('wrong'), false);
  assert.equal(isValidReaderCode(''), false);
});

test('playRps always counters user move playfully', () => {
  const rock = playRps(0);
  assert.equal(rock.anandMove, 1);
  assert.equal(rock.userEmoji, '🪨');
  assert.equal(rock.anandEmoji, '📄');
  assert.match(rock.message, /I win/);

  const scissors = playRps(2);
  assert.equal(scissors.anandMove, 0);
});

test('getTripReaction matches exact Morning Pigeon reactions', () => {
  assert.equal(getTripReaction(0, 3), '');
  assert.equal(getTripReaction(1, 3), 'Mm ye sab vi add krlo ✨');
  assert.equal(getTripReaction(2, 3), 'Mm ye sab vi add krlo ✨');
  assert.equal(getTripReaction(3, 3), 'All three? Best choice 🥹✈️');
});

test('formatYearTwoCountdown reports remaining time and past state', () => {
  const twoDaysBefore = YEAR_TWO_TARGET_MS - (2 * 1440 + 3 * 60 + 15) * 60000;
  assert.equal(
    formatYearTwoCountdown(twoDaysBefore),
    'Begins in 2 days, 3 hours and 15 minutes.',
  );
  assert.equal(formatYearTwoCountdown(YEAR_TWO_TARGET_MS + 1000), 'Year two has begun 🎆');
});

test('hasNoteContent and formatNoteText handle blank and filled notes', () => {
  assert.equal(hasNoteContent({ memory: '  ', thought: '', trip: '' }), false);
  const sample = {
    memory: '12 AM chat',
    thought: 'Chaotic overthinker',
    trip: 'Paris, Japan',
    savedAt: '12/26/2026',
  };
  assert.equal(hasNoteContent(sample), true);
  const text = formatNoteText(sample);
  assert.match(text, /A little note for Anand ♡/);
  assert.match(text, /12 AM chat/);
  assert.match(text, /Paris, Japan/);
  assert.doesNotMatch(text, /Next time/);
});
