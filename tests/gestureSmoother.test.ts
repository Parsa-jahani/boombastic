import { describe, expect, it } from 'vitest';

import { GestureSmoother } from '../src/gesture/gestureSmoother';

describe('GestureSmoother', () => {
  it('emits majority command when cooldown allows', () => {
    const smoother = new GestureSmoother({ cooldownMs: 0, holdMs: 0, minConfidence: 0.5, smoothingWindow: 3 });

    const cmd1 = smoother.push({ command: 'NEXT', confidence: 0.8, timestamp: 1 });
    const cmd2 = smoother.push({ command: 'NEXT', confidence: 0.9, timestamp: 2 });
    const cmd3 = smoother.push({ command: 'PREV', confidence: 0.9, timestamp: 3 });

    expect([cmd1, cmd2, cmd3]).toContain('NEXT');
  });

  it('blocks emits during cooldown', () => {
    const smoother = new GestureSmoother({ cooldownMs: 1000, holdMs: 0, minConfidence: 0.5, smoothingWindow: 1 });
    const first = smoother.push({ command: 'VOL_UP', confidence: 0.9, timestamp: 1000 });
    const second = smoother.push({ command: 'VOL_UP', confidence: 0.9, timestamp: 1100 });
    const third = smoother.push({ command: 'VOL_UP', confidence: 0.9, timestamp: 1500 });

    expect(first).toBe('NONE');
    expect(second).toBe('VOL_UP');
    expect(third).toBe('NONE');
  });

  it('waits until gesture is stable for hold duration', () => {
    const smoother = new GestureSmoother({ cooldownMs: 0, holdMs: 2000, minConfidence: 0.5, smoothingWindow: 1 });
    const first = smoother.push({ command: 'NEXT', confidence: 0.9, timestamp: 1000 });
    const second = smoother.push({ command: 'NEXT', confidence: 0.9, timestamp: 2500 });
    const third = smoother.push({ command: 'NEXT', confidence: 0.9, timestamp: 3100 });

    expect(first).toBe('NONE');
    expect(second).toBe('NONE');
    expect(third).toBe('NEXT');
  });
});
