// Audio effects using synthesized Web Audio API so it works everywhere without asset dependency
class AudioEffects {
  private playBeep(freq: number, duration: number, type: OscillatorType = 'sine') {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration - 0.05);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  }

  playCartAdd() {
    this.playBeep(523.25, 0.15); // C5
  }

  playKitchenBell() {
    this.playBeep(880, 0.4, 'triangle'); // A5 bell style
  }

  playOrderSuccess() {
    this.playBeep(587.33, 0.1); // D5
    setTimeout(() => this.playBeep(698.46, 0.2), 100); // F5
  }

  playPaymentSuccess() {
    this.playBeep(523.25, 0.1); // C5
    setTimeout(() => this.playBeep(659.25, 0.15), 100); // E5
    setTimeout(() => this.playBeep(783.99, 0.35), 200); // G5
  }
}

export const sound = new AudioEffects();
