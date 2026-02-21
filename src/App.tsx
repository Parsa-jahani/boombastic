import { useEffect, useMemo, useReducer, useRef, useState, type ChangeEvent } from 'react';

import { CameraService } from './camera/cameraService';
import { FaceEmotionDetectorService } from './face/faceEmotionDetector';
import { classifyGesture } from './gesture/gestureClassifier';
import { GestureSmoother } from './gesture/gestureSmoother';
import { HandDetectorService } from './gesture/handDetector';
import { AudioEngine } from './player/audioEngine';
import { appReducer, initialState } from './state/store';
import type { GestureCommand } from './types/gestures';
import { CommandHint } from './ui/CommandHint';
import { parseVoiceAction } from './voice/voiceCommands';

interface SpeechRecognitionResultLike {
  0: { transcript: string };
  isFinal: boolean;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: Event) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

function IconCamera(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 6.5 9.3 4h5.4L16 6.5h3a2 2 0 0 1 2 2v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-9a2 2 0 0 1 2-2h3Zm4 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
    </svg>
  );
}

function IconMusic(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 4v10.8a3.2 3.2 0 1 1-1.5-2.8V7.2l-8 2V16a3.2 3.2 0 1 1-1.5-2.8V6.1L18 4Z" />
    </svg>
  );
}

function IconHand(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.5 3a1 1 0 0 1 1 1v6h1V3.5a1 1 0 1 1 2 0V10h1V4.5a1 1 0 1 1 2 0V10h1V6.5a1 1 0 1 1 2 0V13c0 4.7-2.9 8-7.2 8H10C6.7 21 4 18.3 4 15v-2.7a1.3 1.3 0 0 1 2.3-.9L8 13V4a1 1 0 0 1 .5-.9Z" />
    </svg>
  );
}

const FUN_GIFS = [
  {
    title: 'رقص ۱',
    url: 'https://i.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
    fallback: '🕺'
  },
  {
    title: 'رقص ۲',
    url: 'https://i.giphy.com/media/10UeedrT5MIfPG/giphy.gif',
    fallback: '💃'
  },
  {
    title: 'خنده',
    url: 'https://i.giphy.com/media/ICOgUNjpvO0PC/giphy.gif',
    fallback: '😂'
  }
];

function App(): JSX.Element {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [refreshTick, setRefreshTick] = useState(0);
  const [startingCamera, setStartingCamera] = useState(false);

  const [faceReady, setFaceReady] = useState(false);
  const [faceEmotion, setFaceEmotion] = useState('در انتظار دوربین');
  const [faceScore, setFaceScore] = useState(0);
  const [faceCount, setFaceCount] = useState(0);
  const [faceError, setFaceError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [lastVoiceText, setLastVoiceText] = useState('---');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [brokenGifIndexes, setBrokenGifIndexes] = useState<number[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceListeningRef = useRef(false);
  const frameCountRef = useRef(0);
  const lastFaceUpdateRef = useRef(0);

  const camera = useMemo(() => new CameraService(), []);
  const detector = useMemo(() => new HandDetectorService(), []);
  const faceDetector = useMemo(() => new FaceEmotionDetectorService(), []);
  const smoother = useMemo(() => new GestureSmoother(), []);
  const audioEngine = useMemo(() => new AudioEngine(), []);

  const tracks = audioEngine.getTracks();

  const applyVoiceAction = (transcript: string): void => {
    const action = parseVoiceAction(transcript);
    if (!action) {
      return;
    }

    switch (action) {
      case 'PLAY':
        audioEngine.play();
        break;
      case 'PAUSE':
        audioEngine.pause();
        break;
      case 'NEXT':
        audioEngine.next();
        break;
      case 'PREV':
        audioEngine.prev();
        break;
      case 'VOL_UP':
        audioEngine.setVolume(audioEngine.getVolume() + 0.07);
        break;
      case 'VOL_DOWN':
        audioEngine.setVolume(audioEngine.getVolume() - 0.07);
        break;
      case 'MUTE':
        audioEngine.setVolume(0);
        break;
      default:
        return;
    }

    refreshTrackState();
  };

  const refreshTrackState = (): void => {
    const items = audioEngine.getTracks();
    const index = audioEngine.getCurrentIndex();
    const name = items[index]?.name ?? 'هنوز آهنگی انتخاب نشده';
    dispatch({ type: 'SET_TRACK', payload: { name, count: items.length } });
    dispatch({ type: 'SET_VOLUME', payload: audioEngine.getVolume() });
    setRefreshTick((v) => v + 1);
  };

  const applyCommand = (command: GestureCommand): void => {
    switch (command) {
      case 'PLAY_PAUSE':
        audioEngine.playPause();
        break;
      case 'NEXT':
        audioEngine.next();
        break;
      case 'PREV':
        audioEngine.prev();
        break;
      case 'VOL_UP':
        audioEngine.setVolume(audioEngine.getVolume() + 0.05);
        break;
      case 'VOL_DOWN':
        audioEngine.setVolume(audioEngine.getVolume() - 0.05);
        break;
      default:
        return;
    }

    refreshTrackState();
  };

  const stopLoop = (): void => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const runLoop = (): void => {
    const frame = (): void => {
      const video = videoRef.current;
      if (!video) {
        return;
      }

      const now = performance.now();
      const landmarks = detector.detect(video, now);
      if (landmarks) {
        const detected = classifyGesture(landmarks, Date.now());
        const command = smoother.push(detected);
        if (command !== 'NONE') {
          dispatch({ type: 'SET_LAST_GESTURE', payload: command });
          applyCommand(command);
        }
      }

      frameCountRef.current += 1;
      if (faceReady && frameCountRef.current % 7 === 0 && now - lastFaceUpdateRef.current > 220) {
        const faceResult = faceDetector.detect(video, now);
        if (faceResult) {
          setFaceEmotion(faceResult.label);
          setFaceScore(faceResult.score);
          setFaceCount(faceResult.faceCount);
          lastFaceUpdateRef.current = now;
        }
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
  };

  const startCamera = async (): Promise<void> => {
    try {
      setStartingCamera(true);
      dispatch({ type: 'SET_ERROR', payload: null });
      const video = videoRef.current;
      if (!video) {
        return;
      }
      await camera.start(video);
      dispatch({ type: 'SET_CAMERA', payload: true });
      setFaceEmotion(faceReady ? 'در حال تحلیل...' : 'تحلیل چهره آماده نیست');
      if (state.detectorReady) {
        runLoop();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'خطا در راه‌اندازی دوربین.';
      dispatch({ type: 'SET_ERROR', payload: message });
    } finally {
      setStartingCamera(false);
    }
  };

  const stopCamera = (): void => {
    stopLoop();
    camera.stop(videoRef.current ?? undefined);
    smoother.reset();
    setFaceEmotion('در انتظار دوربین');
    setFaceScore(0);
    setFaceCount(0);
    dispatch({ type: 'SET_CAMERA', payload: false });
  };

  const onPickFiles = (event: ChangeEvent<HTMLInputElement>): void => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    audioEngine.load(files);
    refreshTrackState();
  };

  const startVoiceControl = (): void => {
    if (!recognitionRef.current) {
      setVoiceError('کنترل صوتی روی این مرورگر پشتیبانی نمی‌شود.');
      return;
    }
    setVoiceError(null);
    try {
      recognitionRef.current.start();
      voiceListeningRef.current = true;
      setVoiceListening(true);
    } catch {
      setVoiceError('میکروفون فعال نشد. دسترسی میکروفون را Allow کن.');
    }
  };

  const stopVoiceControl = (): void => {
    voiceListeningRef.current = false;
    setVoiceListening(false);
    recognitionRef.current?.stop();
  };

  useEffect(() => {
    if (!state.cameraActive || !state.detectorReady) {
      return;
    }
    runLoop();
    return () => stopLoop();
  }, [state.cameraActive, state.detectorReady]);

  useEffect(() => {
    const SRConstructor = (
      window as Window & {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      }
    ).SpeechRecognition ?? (
      window as Window & {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      }
    ).webkitSpeechRecognition;

    if (!SRConstructor) {
      setVoiceSupported(false);
      return;
    }

    const recognition = new SRConstructor();
    recognition.lang = 'fa-IR';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (ev): void => {
      for (let index = ev.resultIndex; index < ev.results.length; index += 1) {
        const result = ev.results[index];
        if (!result.isFinal) {
          continue;
        }
        const spoken = result[0]?.transcript?.trim() ?? '';
        if (!spoken) {
          continue;
        }
        setLastVoiceText(spoken);
        applyVoiceAction(spoken);
      }
    };

    recognition.onerror = (): void => {
      setVoiceError('خطا در تشخیص صدا. دسترسی میکروفون را بررسی کن.');
    };

    recognition.onend = (): void => {
      if (voiceListeningRef.current) {
        try {
          recognition.start();
        } catch {
          setVoiceError('کنترل صوتی متوقف شد. دوباره روشنش کن.');
          voiceListeningRef.current = false;
          setVoiceListening(false);
        }
      }
    };

    recognitionRef.current = recognition;
    setVoiceSupported(true);

    return () => {
      voiceListeningRef.current = false;
      try {
        recognition.stop();
      } catch {
        return;
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    const init = async (): Promise<void> => {
      const [handInit, faceInit] = await Promise.allSettled([detector.init(), faceDetector.init()]);
      if (!active) {
        return;
      }

      if (handInit.status === 'fulfilled') {
        dispatch({ type: 'SET_DETECTOR_READY', payload: true });
      } else {
        dispatch({ type: 'SET_ERROR', payload: 'مدل تشخیص دست بارگذاری نشد. اینترنت را بررسی کن.' });
      }

      if (faceInit.status === 'fulfilled') {
        setFaceReady(true);
      } else {
        setFaceError('تحلیل احساس چهره در دسترس نیست.');
      }
    };

    void init();

    return () => {
      active = false;
      stopLoop();
      camera.stop(videoRef.current ?? undefined);
      detector.close();
      faceDetector.close();
      stopVoiceControl();
      audioEngine.destroy();
    };
  }, [audioEngine, camera, detector, faceDetector]);

  return (
    <main className="app" data-refresh={refreshTick}>
      <header className="hero">
        <h1>موزیک‌پلیر ژست‌محور</h1>
        <p className="subtitle">پخش آهنگ با کنترل کامل دست روی دوربین مک‌بوک</p>
      </header>

      <section className="grid">
        <div className="card">
          <h3 className="card-title">
            <span className="icon-badge">
              <IconCamera />
            </span>
            دوربین
          </h3>
          <div className="video-wrap">
            <video ref={videoRef} autoPlay playsInline muted className="video" />
            {!state.cameraActive ? <div className="video-overlay">برای شروع، دوربین را روشن کن</div> : null}
          </div>
          <div className="row">
            <button onClick={() => void startCamera()} disabled={state.cameraActive || startingCamera}>
              {startingCamera ? 'در حال اتصال...' : 'شروع دوربین'}
            </button>
            <button onClick={stopCamera} disabled={!state.cameraActive}>
              توقف دوربین
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">
            <span className="icon-badge">
              <IconMusic />
            </span>
            آهنگ‌ها
          </h3>
          <input type="file" accept="audio/*" multiple onChange={onPickFiles} />
          <p>تعداد فایل‌ها: {state.trackCount}</p>
          <p>آهنگ فعلی: {state.currentTrackName}</p>
          <div className="row">
            <button onClick={() => applyCommand('PREV')}>قبلی</button>
            <button onClick={() => applyCommand('PLAY_PAUSE')}>پخش/مکث</button>
            <button onClick={() => applyCommand('NEXT')}>بعدی</button>
          </div>
          <div className="row">
            <button onClick={() => applyCommand('VOL_DOWN')}>صدا -</button>
            <span>{Math.round(state.volume * 100)}%</span>
            <button onClick={() => applyCommand('VOL_UP')}>صدا +</button>
          </div>
        </div>

        <CommandHint command={state.lastGesture} />

        <div className="card">
          <h3 className="card-title">
            <span className="icon-badge">
              <IconHand />
            </span>
            نگاشت ژست‌ها
          </h3>
          <ul className="gesture-list">
            <li><strong>کف دست باز:</strong> پخش/مکث</li>
            <li><strong>دو انگشت (اشاره + وسطی):</strong> آهنگ بعدی</li>
            <li><strong>سه انگشت (اشاره + وسطی + حلقه):</strong> آهنگ قبلی</li>
            <li><strong>شست بالا:</strong> افزایش صدا</li>
            <li><strong>شست پایین:</strong> کاهش صدا</li>
          </ul>
          <p>برای تشخیص بهتر، هر ژست را حدود ۲ ثانیه ثابت نگه دار.</p>
        </div>
      </section>

      <section className="bottom-grid">
        <section className="voice-card">
          <h3>کنترل صوتی فارسی</h3>
          <p>فرمان‌ها: «شروع کن»، «بزن آتیش»، «خفه»، «قطع کن»، «خاموش»، «بعدی»، «قبلی»</p>
          <div className="row">
            <button onClick={startVoiceControl} disabled={!voiceSupported || voiceListening}>
              روشن کردن میکروفون
            </button>
            <button onClick={stopVoiceControl} disabled={!voiceListening}>
              خاموش کردن میکروفون
            </button>
          </div>
          <p>وضعیت: <strong>{voiceListening ? 'در حال گوش دادن' : 'خاموش'}</strong></p>
          <p>آخرین جمله: <strong>{lastVoiceText}</strong></p>
        </section>

        <section className="fun-card">
          <h3>حالت فان</h3>
          <p>خنده و رقص موقع موزیک</p>
          <div className="fun-grid">
            {FUN_GIFS.map((gif, index) => (
              <article key={gif.title} className="gif-tile">
                {brokenGifIndexes.includes(index) ? (
                  <div className="gif-fallback" aria-label={gif.title}>
                    <span>{gif.fallback}</span>
                  </div>
                ) : (
                  <img
                    src={gif.url}
                    alt={gif.title}
                    loading="lazy"
                    onError={() => setBrokenGifIndexes((prev) => (prev.includes(index) ? prev : [...prev, index]))}
                  />
                )}
                <span>{gif.title}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="face-panel">
          <h3>تحلیل آنی چهره</h3>
          <p>احساس لحظه‌ای: <strong>{faceEmotion}</strong></p>
          <p>تعداد نفرات داخل کادر: <strong>{faceCount}</strong></p>
          <div className="meter" aria-label="face-confidence">
            <div className="meter-fill" style={{ width: `${Math.round(faceScore * 100)}%` }} />
          </div>
          <p className="meter-label">اعتماد مدل: {Math.round(faceScore * 100)}%</p>
          <p className="muted-note">این تحلیل تقریبی است و فقط برای سرگرمی نمایش داده می‌شود.</p>
        </section>
      </section>

      {state.error ? <p className="error">{state.error}</p> : null}
      {faceError ? <p className="error">{faceError}</p> : null}
      {voiceError ? <p className="error">{voiceError}</p> : null}
      {!state.detectorReady ? <p className="status">مدل ژست هنوز لود نشده؛ تصویر دوربین فعال است ولی کنترل دستی موقتاً غیرفعال است.</p> : null}
      {tracks.length === 0 ? <p className="status">برای شروع، چند فایل صوتی انتخاب کن.</p> : null}
    </main>
  );
}

export default App;
