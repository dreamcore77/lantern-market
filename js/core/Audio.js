// Tiny synthesized chimes: no downloads, music files or autoplay.
export class Audio {
  constructor() {
    this.enabled = false;
    this.context = null;
  }
  async toggle() {
    if (this.enabled) {
      this.enabled = false;
      return false;
    }
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      this.context ??= new Context();
      await this.context.resume();
      this.enabled = true;
      this.play("collect");
      return true;
    } catch {
      this.enabled = false;
      return false;
    }
  }
  play(type) {
    if (!this.enabled || !this.context) return;
    const notes =
      type === "light"
        ? [523.25, 659.25, 783.99]
        : type === "deposit"
          ? [392, 523.25]
          : [880, 1174.66];
    notes.forEach((frequency, i) => {
      const start = this.context.currentTime + i * 0.09,
        osc = this.context.createOscillator(),
        gain = this.context.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.035, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(this.context.destination);
      osc.start(start);
      osc.stop(start + 0.4);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    });
  }
}
