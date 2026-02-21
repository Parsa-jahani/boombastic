import { describe, expect, it } from 'vitest';

import { classifyGesture } from '../src/gesture/gestureClassifier';
import type { LandmarkPoint } from '../src/types/gestures';

function makeLandmarks(): LandmarkPoint[] {
  return Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
}

describe('classifyGesture', () => {
  it('returns PLAY_PAUSE for open palm', () => {
    const lm = makeLandmarks();
    lm[8].y = 0.1; lm[6].y = 0.2; lm[5].y = 0.3;
    lm[12].y = 0.1; lm[10].y = 0.2; lm[9].y = 0.3;
    lm[16].y = 0.1; lm[14].y = 0.2; lm[13].y = 0.3;
    lm[20].y = 0.1; lm[18].y = 0.2; lm[17].y = 0.3;

    expect(classifyGesture(lm).command).toBe('PLAY_PAUSE');
  });

  it('returns NEXT for two extended fingers', () => {
    const lm = makeLandmarks();
    lm[8].y = 0.1; lm[6].y = 0.2; lm[5].y = 0.3;
    lm[12].y = 0.1; lm[10].y = 0.2; lm[9].y = 0.3;

    lm[16].y = 0.7; lm[14].y = 0.6; lm[13].y = 0.5;
    lm[20].y = 0.7; lm[18].y = 0.6; lm[17].y = 0.5;

    expect(classifyGesture(lm).command).toBe('NEXT');
  });

  it('returns PREV for three extended fingers', () => {
    const lm = makeLandmarks();
    lm[8].y = 0.1; lm[6].y = 0.2; lm[5].y = 0.3;
    lm[12].y = 0.1; lm[10].y = 0.2; lm[9].y = 0.3;
    lm[16].y = 0.1; lm[14].y = 0.2; lm[13].y = 0.3;

    lm[20].y = 0.7; lm[18].y = 0.6; lm[17].y = 0.5;

    expect(classifyGesture(lm).command).toBe('PREV');
  });
});
