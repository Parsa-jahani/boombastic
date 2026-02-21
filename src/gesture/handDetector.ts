import type { LandmarkPoint } from '../types/gestures';

import {
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult
} from '@mediapipe/tasks-vision';

const TASK_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export class HandDetectorService {
  private detector: HandLandmarker | null = null;

  async init(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(TASK_BASE);
    this.detector = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL
      },
      runningMode: 'VIDEO',
      numHands: 1,
      minTrackingConfidence: 0.5,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5
    });
  }

  detect(video: HTMLVideoElement, timestampMs: number): LandmarkPoint[] | null {
    if (!this.detector) {
      return null;
    }
    const result: HandLandmarkerResult = this.detector.detectForVideo(video, timestampMs);
    const firstHand = result.landmarks[0];
    return firstHand
      ? firstHand.map((point) => ({ x: point.x, y: point.y, z: point.z }))
      : null;
  }

  close(): void {
    this.detector?.close();
    this.detector = null;
  }
}
