import type { GestureCommand } from '../types/gestures';

export interface AppState {
  cameraActive: boolean;
  detectorReady: boolean;
  error: string | null;
  lastGesture: GestureCommand;
  volume: number;
  currentTrackName: string;
  trackCount: number;
}

export type AppAction =
  | { type: 'SET_CAMERA'; payload: boolean }
  | { type: 'SET_DETECTOR_READY'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_LAST_GESTURE'; payload: GestureCommand }
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'SET_TRACK'; payload: { name: string; count: number } };

export const initialState: AppState = {
  cameraActive: false,
  detectorReady: false,
  error: null,
  lastGesture: 'NONE',
  volume: 0.5,
  currentTrackName: 'هنوز آهنگی انتخاب نشده',
  trackCount: 0
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CAMERA':
      return { ...state, cameraActive: action.payload };
    case 'SET_DETECTOR_READY':
      return { ...state, detectorReady: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_LAST_GESTURE':
      return { ...state, lastGesture: action.payload };
    case 'SET_VOLUME':
      return { ...state, volume: action.payload };
    case 'SET_TRACK':
      return {
        ...state,
        currentTrackName: action.payload.name,
        trackCount: action.payload.count
      };
    default:
      return state;
  }
}
