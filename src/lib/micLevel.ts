/**
 * Live mic level meter (Web Audio AnalyserNode -> RMS), independent of the
 * Web Speech recognizer. Drives the VU-style segment bar purely through a
 * JS-computed 0..1 level number - the bar itself is plain CSS divs, no
 * canvas/WebGL involved here.
 */

type MicLevelCallback = (level: number) => void;

type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext };

export class MicLevelMeter {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private stream: MediaStream | null = null;
  private dataArray: Uint8Array | null = null;
  private rafId = 0;
  private onLevel: MicLevelCallback = () => undefined;

  public setOnLevel(callback: MicLevelCallback): void {
    this.onLevel = callback;
  }

  public async start(): Promise<void> {
    if (this.audioContext) {
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return;
    }

    const AudioContextCtor = window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextCtor) {
      return;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return;
    }

    this.audioContext = new AudioContextCtor();
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256;
    this.dataArray = new Uint8Array(this.analyser.fftSize);
    this.source = this.audioContext.createMediaStreamSource(this.stream);
    this.source.connect(this.analyser);

    const tick = () => {
      if (!this.analyser || !this.dataArray) {
        return;
      }

      this.analyser.getByteTimeDomainData(this.dataArray);

      let sumSquares = 0;
      for (let i = 0; i < this.dataArray.length; i += 1) {
        const centered = (this.dataArray[i] - 128) / 128;
        sumSquares += centered * centered;
      }

      const rms = Math.sqrt(sumSquares / this.dataArray.length);
      this.onLevel(Math.min(1, rms * 4));
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }

    this.source?.disconnect();
    this.source = null;
    this.analyser = null;
    this.dataArray = null;

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }

    if (this.audioContext) {
      void this.audioContext.close();
      this.audioContext = null;
    }

    this.onLevel(0);
  }
}
