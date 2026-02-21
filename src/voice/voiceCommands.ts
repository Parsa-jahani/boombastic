export type VoiceAction = 'PLAY' | 'PAUSE' | 'NEXT' | 'PREV' | 'VOL_UP' | 'VOL_DOWN' | 'MUTE';

function normalizePersian(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasAny(text: string, phrases: string[]): boolean {
  return phrases.some((phrase) => text.includes(phrase));
}

export function parseVoiceAction(transcript: string): VoiceAction | null {
  const text = normalizePersian(transcript);
  if (!text) {
    return null;
  }

  if (hasAny(text, ['خفه', 'خفه شو', 'قطع کن', 'قطعش کن', 'خاموش', 'استاپ', 'توقف', 'مکث'])) {
    return 'PAUSE';
  }

  if (hasAny(text, ['شروع کن', 'شروع', 'استارت', 'پخش کن', 'پخش', 'بزن آتیش', 'بزن اتیش'])) {
    return 'PLAY';
  }

  if (hasAny(text, ['آهنگ بعدی', 'بعدی', 'بعد'])) {
    return 'NEXT';
  }

  if (hasAny(text, ['آهنگ قبلی', 'قبلی', 'قبلی', 'برگرد عقب'])) {
    return 'PREV';
  }

  if (hasAny(text, ['صدا زیاد', 'بلندتر', 'ولوم بالا', 'زیاد کن'])) {
    return 'VOL_UP';
  }

  if (hasAny(text, ['صدا کم', 'آروم تر', 'اروم تر', 'ولوم پایین', 'کم کن'])) {
    return 'VOL_DOWN';
  }

  if (hasAny(text, ['بی صدا', 'سایلنت', 'mute'])) {
    return 'MUTE';
  }

  return null;
}
