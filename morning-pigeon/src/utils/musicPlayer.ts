// Gentle Web Audio melody synthesizer adapted from the original Morning Pigeon HTML
const MELODY_NOTES = [262, 330, 392, 494, 220, 262, 330, 392, 175, 220, 262, 330, 196, 247, 294, 392];

class MusicPlayer {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private beat = 0;
  private playing = false;

  private playNote(freq: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 1.65);
  }

  public start(): boolean {
    this.stop();
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.playing = true;
      this.timer = window.setInterval(() => {
        const freq = MELODY_NOTES[this.beat % MELODY_NOTES.length];
        this.playNote(freq);
        if (this.beat % 4 === 0) {
          this.playNote(freq / 2);
        }
        this.beat += 1;
      }, 520);
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  public stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.playing = false;
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

export const musicPlayer = new MusicPlayer();
