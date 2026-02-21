import type { GestureCommand, GestureConfig, GestureResult } from '../types/gestures';

const DEFAULT_CONFIG: GestureConfig = {
  cooldownMs: 700,
  holdMs: 2000,
  minConfidence: 0.65,
  smoothingWindow: 5
};

export class GestureSmoother {
  private readonly config: GestureConfig;
  private readonly window: GestureResult[] = [];
  private lastEmitTs = 0;
  private stableCommand: GestureCommand = 'NONE';
  private stableSinceTs = 0;

  constructor(config: Partial<GestureConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  push(sample: GestureResult): GestureCommand {
    if (sample.command === 'NONE' || sample.confidence < this.config.minConfidence) {
      this.window.length = 0;
      this.stableCommand = 'NONE';
      this.stableSinceTs = 0;
      return 'NONE';
    }

    this.window.push(sample);
    if (this.window.length > this.config.smoothingWindow) {
      this.window.shift();
    }

    const candidate = this.getMajority();
    if (candidate === 'NONE') {
      this.stableCommand = 'NONE';
      this.stableSinceTs = 0;
      return 'NONE';
    }

    if (candidate !== this.stableCommand) {
      this.stableCommand = candidate;
      this.stableSinceTs = sample.timestamp;
      return 'NONE';
    }

    const now = sample.timestamp;
    if (now - this.stableSinceTs < this.config.holdMs) {
      return 'NONE';
    }

    if (now - this.lastEmitTs < this.config.cooldownMs) {
      return 'NONE';
    }

    this.lastEmitTs = now;
    this.window.length = 0;
    this.stableCommand = 'NONE';
    this.stableSinceTs = 0;
    return candidate;
  }

  reset(): void {
    this.window.length = 0;
    this.lastEmitTs = 0;
    this.stableCommand = 'NONE';
    this.stableSinceTs = 0;
  }

  private getMajority(): GestureCommand {
    if (this.window.length === 0) {
      return 'NONE';
    }

    const counts = new Map<GestureCommand, number>();
    for (const item of this.window) {
      counts.set(item.command, (counts.get(item.command) ?? 0) + 1);
    }

    let best: GestureCommand = 'NONE';
    let max = 0;
    for (const [command, count] of counts.entries()) {
      if (count > max) {
        max = count;
        best = command;
      }
    }

    const threshold = Math.ceil(this.window.length / 2);
    return max >= threshold ? best : 'NONE';
  }
}
