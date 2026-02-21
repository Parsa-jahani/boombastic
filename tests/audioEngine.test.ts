import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AudioEngine } from '../src/player/audioEngine';

let createObjectURLMock = vi.fn(() => 'blob:test-url');
let revokeObjectURLMock = vi.fn();

class FakeAudio {
  src = '';
  paused = true;
  preload = 'auto';
  volume = 0.5;
  play = vi.fn(async () => {
    this.paused = false;
  });
  pause = vi.fn(() => {
    this.paused = true;
  });
  addEventListener = vi.fn();
}

describe('AudioEngine', () => {
  beforeEach(() => {
    createObjectURLMock = vi.fn(() => 'blob:test-url');
    revokeObjectURLMock = vi.fn();
    vi.stubGlobal('URL', {
      createObjectURL: createObjectURLMock,
      revokeObjectURL: revokeObjectURLMock
    });
  });

  it('loads tracks and syncs source', () => {
    const fake = new FakeAudio();
    const engine = new AudioEngine(() => fake as unknown as HTMLAudioElement);

    const files = [new File(['a'], 'one.mp3', { type: 'audio/mpeg' })];
    engine.load(files);

    expect(engine.getTracks()).toHaveLength(1);
    expect(fake.src).toBe('blob:test-url');
  });

  it('next changes current index', () => {
    const fake = new FakeAudio();
    const engine = new AudioEngine(() => fake as unknown as HTMLAudioElement);

    const files = [
      new File(['a'], 'one.mp3', { type: 'audio/mpeg' }),
      new File(['b'], 'two.mp3', { type: 'audio/mpeg' })
    ];

    let count = 0;
    createObjectURLMock.mockImplementation(() => `blob:url-${count++}`);

    engine.load(files);
    engine.next();

    expect(engine.getCurrentIndex()).toBe(1);
    expect(fake.src).toBe('blob:url-1');
  });
});
