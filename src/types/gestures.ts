export type GestureCommand =
  | 'PLAY_PAUSE'
  | 'NEXT'
  | 'PREV'
  | 'VOL_UP'
  | 'VOL_DOWN'
  | 'NONE';

export interface GestureResult {
  command: GestureCommand;
  confidence: number;
  timestamp: number;
}

export interface GestureConfig {
  cooldownMs: number;
  holdMs: number;
  minConfidence: number;
  smoothingWindow: number;
}

export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
}
