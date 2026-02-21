import type { GestureCommand, GestureResult, LandmarkPoint } from '../types/gestures';

const WRIST = 0;
const THUMB_CMC = 1;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const INDEX_PIP = 6;
const INDEX_TIP = 8;
const MIDDLE_MCP = 9;
const MIDDLE_PIP = 10;
const MIDDLE_TIP = 12;
const RING_MCP = 13;
const RING_PIP = 14;
const RING_TIP = 16;
const PINKY_MCP = 17;
const PINKY_PIP = 18;
const PINKY_TIP = 20;

function isFingerExtended(landmarks: LandmarkPoint[], tip: number, pip: number, mcp: number): boolean {
  return landmarks[tip].y < landmarks[pip].y && landmarks[pip].y < landmarks[mcp].y;
}

function foldScore(landmarks: LandmarkPoint[], tip: number, pip: number): number {
  return landmarks[tip].y - landmarks[pip].y;
}

export function classifyGesture(
  landmarks: LandmarkPoint[],
  timestamp = Date.now()
): GestureResult {
  if (landmarks.length < 21) {
    return { command: 'NONE', confidence: 0, timestamp };
  }

  const wrist = landmarks[WRIST];
  const thumbTip = landmarks[THUMB_TIP];

  const indexExtended = isFingerExtended(landmarks, INDEX_TIP, INDEX_PIP, INDEX_MCP);
  const middleExtended = isFingerExtended(landmarks, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP);
  const ringExtended = isFingerExtended(landmarks, RING_TIP, RING_PIP, RING_MCP);
  const pinkyExtended = isFingerExtended(landmarks, PINKY_TIP, PINKY_PIP, PINKY_MCP);

  const thumbUp = thumbTip.y < landmarks[THUMB_CMC].y;
  const thumbDown = thumbTip.y > landmarks[THUMB_CMC].y;

  const nonIndexFolded =
    foldScore(landmarks, MIDDLE_TIP, MIDDLE_PIP) > 0 &&
    foldScore(landmarks, RING_TIP, RING_PIP) > 0 &&
    foldScore(landmarks, PINKY_TIP, PINKY_PIP) > 0;

  const allExtended = indexExtended && middleExtended && ringExtended && pinkyExtended;
  if (allExtended) {
    return { command: 'PLAY_PAUSE', confidence: 0.9, timestamp };
  }

  if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
    return { command: 'NEXT', confidence: 0.84, timestamp };
  }

  if (indexExtended && middleExtended && ringExtended && !pinkyExtended) {
    return { command: 'PREV', confidence: 0.84, timestamp };
  }

  const thumbDominant = Math.abs(thumbTip.y - wrist.y) > 0.1 && nonIndexFolded;
  if (thumbDominant && thumbUp) {
    return { command: 'VOL_UP', confidence: 0.78, timestamp };
  }

  if (thumbDominant && thumbDown) {
    return { command: 'VOL_DOWN', confidence: 0.78, timestamp };
  }

  return { command: 'NONE', confidence: 0.2, timestamp };
}

export function commandLabel(command: GestureCommand): string {
  switch (command) {
    case 'PLAY_PAUSE':
      return 'پخش/مکث';
    case 'NEXT':
      return 'آهنگ بعدی';
    case 'PREV':
      return 'آهنگ قبلی';
    case 'VOL_UP':
      return 'صدا +';
    case 'VOL_DOWN':
      return 'صدا -';
    default:
      return 'نامشخص';
  }
}
