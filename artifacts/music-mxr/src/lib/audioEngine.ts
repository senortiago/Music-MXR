export interface EqBandConfig {
  label: string;
  freq: number;
  type: BiquadFilterType;
}

export const EQ_BANDS: EqBandConfig[] = [
  { label: "32Hz", freq: 32, type: "lowshelf" },
  { label: "64Hz", freq: 64, type: "peaking" },
  { label: "125Hz", freq: 125, type: "peaking" },
  { label: "250Hz", freq: 250, type: "peaking" },
  { label: "500Hz", freq: 500, type: "peaking" },
  { label: "1kHz", freq: 1000, type: "peaking" },
  { label: "2kHz", freq: 2000, type: "peaking" },
  { label: "4kHz", freq: 4000, type: "peaking" },
  { label: "8kHz", freq: 8000, type: "peaking" },
  { label: "16kHz", freq: 16000, type: "highshelf" },
];

export const EQ_PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  Surround: [4, 3, 2, 1, 0, 1, 2, 3, 4, 5],
  Dolby: [3, 2, 0, -1, -2, -1, 0, 2, 3, 4],
  Atmos: [5, 4, 3, 1, 0, 0, 1, 3, 4, 6],
  Bass: [8, 7, 5, 3, 1, 0, -1, -1, 0, 0],
  Treble: [0, 0, 0, 1, 2, 3, 5, 7, 8, 9],
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterEqInput: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private masterGainNode: GainNode | null = null;
  private masterAnalyserNode: AnalyserNode | null = null;
  private masterTimeData: Uint8Array | null = null;

  private gains: number[] = [...EQ_PRESETS.Flat];
  private masterGainVal: number = 75;
  private activePreset: string = "Flat";
  private listeners: Set<() => void> = new Set();

  public getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.setupGraph();
    }
    return this.ctx;
  }

  private setupGraph() {
    if (!this.ctx) return;

    this.masterEqInput = this.ctx.createGain();
    this.masterGainNode = this.ctx.createGain();
    this.masterGainNode.gain.value = this.calcMasterGain(this.masterGainVal);

    // Analyser node right after master gain to capture real master output volume
    this.masterAnalyserNode = this.ctx.createAnalyser();
    this.masterAnalyserNode.fftSize = 256;
    this.masterAnalyserNode.smoothingTimeConstant = 0.3;
    this.masterTimeData = new Uint8Array(this.masterAnalyserNode.fftSize);

    this.masterGainNode.connect(this.masterAnalyserNode);
    this.masterAnalyserNode.connect(this.ctx.destination);

    // Build 10-band biquad filter chain in series
    this.eqFilters = EQ_BANDS.map((band, idx) => {
      const filter = this.ctx!.createBiquadFilter();
      filter.type = band.type;
      filter.frequency.value = band.freq;
      filter.gain.value = this.gains[idx];
      if (band.type === "peaking") {
        filter.Q.value = 1.4;
      }
      return filter;
    });

    // Connect: masterEqInput -> filter[0] -> filter[1] -> ... -> filter[9] -> masterGainNode
    let prevNode: AudioNode = this.masterEqInput;
    for (const filter of this.eqFilters) {
      prevNode.connect(filter);
      prevNode = filter;
    }
    prevNode.connect(this.masterGainNode);
  }

  public getMasterInput(): GainNode {
    this.getContext();
    return this.masterEqInput!;
  }

  /**
   * Returns current master output audio levels [leftLevel, rightLevel] between 0.0 and 1.0
   */
  public getMasterLevels(): [number, number] {
    if (!this.masterAnalyserNode || !this.masterTimeData) return [0, 0];
    this.masterAnalyserNode.getByteTimeDomainData(this.masterTimeData as Uint8Array<ArrayBuffer>);
    
    // Calculate RMS amplitude
    let sumSquares = 0;
    const len = this.masterTimeData.length;
    for (let i = 0; i < len; i++) {
      const normalized = (this.masterTimeData[i] - 128) / 128;
      sumSquares += normalized * normalized;
    }
    const rms = Math.sqrt(sumSquares / len);
    // Peak boost for VU responsiveness (0.0 to 1.0)
    const level = Math.min(1, rms * 3.5);
    // Slight stereo variation for visual realism
    const left = level;
    const right = Math.min(1, level * 0.96);
    return [left, right];
  }

  public resume() {
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  private calcMasterGain(val: number): number {
    // 0 = 0, 75 = 1.0 (unity), 100 = ~1.33
    return val <= 0 ? 0 : Math.pow(val / 75, 1.3);
  }

  public getGains(): number[] {
    return [...this.gains];
  }

  public getActivePreset(): string {
    return this.activePreset;
  }

  public getMasterGain(): number {
    return this.masterGainVal;
  }

  public setGain(index: number, dbValue: number) {
    if (index < 0 || index >= this.gains.length) return;
    this.gains[index] = dbValue;
    this.activePreset = "Custom";

    if (this.ctx && this.eqFilters[index]) {
      this.eqFilters[index].gain.setTargetAtTime(dbValue, this.ctx.currentTime, 0.015);
    }
    this.notify();
  }

  public setPreset(name: string) {
    const preset = EQ_PRESETS[name];
    if (!preset) return;
    this.activePreset = name;
    this.gains = [...preset];

    if (this.ctx && this.eqFilters.length === preset.length) {
      preset.forEach((val, i) => {
        this.eqFilters[i].gain.setTargetAtTime(val, this.ctx!.currentTime, 0.015);
      });
    }
    this.notify();
  }

  public setMasterGain(val: number) {
    this.masterGainVal = Math.max(0, Math.min(100, val));
    const linearGain = this.calcMasterGain(this.masterGainVal);

    if (this.ctx && this.masterGainNode) {
      this.masterGainNode.gain.setTargetAtTime(linearGain, this.ctx.currentTime, 0.015);
    }
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (err) {
        console.error(err);
      }
    }
  }
}

export const audioEngine = new AudioEngine();
