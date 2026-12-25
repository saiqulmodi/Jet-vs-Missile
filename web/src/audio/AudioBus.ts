// One AudioContext for the whole game, started by the first key press, tap or click
// (browsers keep sound off until the player does something).

type Listener = (ctx: AudioContext, out: GainNode) => void;

class Bus {
  ctx: AudioContext | null = null;
  out: GainNode | null = null;
  private listeners: Listener[] = [];
  /** the mute button (index.html #mute-btn); remembered on this device */
  muted = false;

  constructor() {
    try {
      this.muted = localStorage.getItem('fighter-mute-v1') === '1';
    } catch {
      /* storage blocked */
    }
    const start = (): void => {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        return;
      }
      if (!window.AudioContext) return;
      const ctx = new AudioContext();
      const out = ctx.createGain();
      out.gain.value = this.muted ? 0 : 0.9;
      out.connect(ctx.destination);
      this.ctx = ctx;
      this.out = out;
      for (const l of this.listeners) l(ctx, out);
    };
    window.addEventListener('keydown', start);
    window.addEventListener('pointerdown', start);
  }

  setMuted(on: boolean): void {
    this.muted = on;
    if (this.out) this.out.gain.value = on ? 0 : 0.9;
    try {
      localStorage.setItem('fighter-mute-v1', on ? '1' : '0');
    } catch {
      /* storage blocked */
    }
  }

  /** Run `fn` once the context exists (now, or after the first gesture). */
  onReady(fn: Listener): void {
    if (this.ctx && this.out) fn(this.ctx, this.out);
    else this.listeners.push(fn);
  }
}

export const audioBus = new Bus();
