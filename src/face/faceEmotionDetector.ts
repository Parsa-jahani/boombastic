import {
  FaceLandmarker,
  FilesetResolver,
  type Category,
  type FaceLandmarkerResult
} from '@mediapipe/tasks-vision';

const TASK_BASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

export interface FaceEmotionResult {
  label: string;
  score: number;
  faceCount: number;
}

export class FaceEmotionDetectorService {
  private detector: FaceLandmarker | null = null;

  async init(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(TASK_BASE);
    this.detector = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL
      },
      runningMode: 'VIDEO',
      numFaces: 6,
      outputFaceBlendshapes: true
    });
  }

  detect(video: HTMLVideoElement, timestampMs: number): FaceEmotionResult | null {
    if (!this.detector) {
      return null;
    }

    const result: FaceLandmarkerResult = this.detector.detectForVideo(video, timestampMs);
    const faceCount = result.faceLandmarks.length;
    const blendShapes = result.faceBlendshapes[0]?.categories;

    if (faceCount === 0 || !blendShapes || blendShapes.length === 0) {
      return { label: 'چهره پیدا نشد', score: 0, faceCount };
    }

    const happy = this.get(blendShapes, 'mouthSmileLeft') + this.get(blendShapes, 'mouthSmileRight');
    const surprised =
      this.get(blendShapes, 'jawOpen') +
      this.get(blendShapes, 'browInnerUp') +
      this.get(blendShapes, 'eyeWideLeft') +
      this.get(blendShapes, 'eyeWideRight');
    const sad =
      this.get(blendShapes, 'mouthFrownLeft') +
      this.get(blendShapes, 'mouthFrownRight') +
      this.get(blendShapes, 'browDownLeft') +
      this.get(blendShapes, 'browDownRight');

    const candidates = [
      { label: 'شاد', score: happy / 2 },
      { label: 'متعجب', score: surprised / 4 },
      { label: 'ناراحت', score: sad / 4 },
      { label: 'خنثی', score: 0.35 }
    ];

    let best = candidates[0];
    for (const candidate of candidates) {
      if (candidate.score > best.score) {
        best = candidate;
      }
    }

    if (best.score < 0.25) {
      return { label: 'خنثی', score: 0.35, faceCount };
    }

    return { label: best.label, score: Math.min(1, best.score), faceCount };
  }

  close(): void {
    this.detector?.close();
    this.detector = null;
  }

  private get(categories: Category[], name: string): number {
    return categories.find((entry) => entry.categoryName === name)?.score ?? 0;
  }
}
