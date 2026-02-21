import { describe, expect, it } from 'vitest';

import { parseVoiceAction } from '../src/voice/voiceCommands';

describe('parseVoiceAction', () => {
  it('parses pause intents in Persian slang', () => {
    expect(parseVoiceAction('خفه')).toBe('PAUSE');
    expect(parseVoiceAction('قطع کن')).toBe('PAUSE');
    expect(parseVoiceAction('خاموش')).toBe('PAUSE');
  });

  it('parses play intents', () => {
    expect(parseVoiceAction('شروع کن')).toBe('PLAY');
    expect(parseVoiceAction('بزن آتیش')).toBe('PLAY');
  });

  it('parses navigation intents', () => {
    expect(parseVoiceAction('بعدی')).toBe('NEXT');
    expect(parseVoiceAction('قبلی')).toBe('PREV');
  });
});
