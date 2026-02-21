export interface Track {
  name: string;
  file: File;
  url: string;
}

export interface AudioController {
  load(files: File[]): void;
  playPause(): void;
  play(): void;
  pause(): void;
  isPlaying(): boolean;
  next(): void;
  prev(): void;
  setVolume(value: number): void;
  getVolume(): number;
  getCurrentIndex(): number;
  getTracks(): Track[];
  destroy(): void;
}

type AudioFactory = () => HTMLAudioElement;

export class AudioEngine implements AudioController {
  private readonly audio: HTMLAudioElement;
  private tracks: Track[] = [];
  private currentIndex = 0;

  constructor(createAudio: AudioFactory = () => new Audio()) {
    this.audio = createAudio();
    this.audio.preload = 'auto';
    this.audio.volume = 0.5;
    this.audio.addEventListener('ended', () => this.next());
  }

  load(files: File[]): void {
    this.revokeUrls();
    this.tracks = files
      .filter((file) => file.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg)$/i.test(file.name))
      .map((file) => ({ name: file.name, file, url: URL.createObjectURL(file) }));

    this.currentIndex = 0;
    this.syncSource();
  }

  playPause(): void {
    if (!this.audio.src) {
      return;
    }
    if (this.audio.paused) {
      void this.audio.play();
      return;
    }
    this.audio.pause();
  }

  play(): void {
    if (!this.audio.src) {
      return;
    }
    if (this.audio.paused) {
      void this.audio.play();
    }
  }

  pause(): void {
    this.audio.pause();
  }

  isPlaying(): boolean {
    return !this.audio.paused;
  }

  next(): void {
    if (this.tracks.length === 0) {
      return;
    }
    this.currentIndex = (this.currentIndex + 1) % this.tracks.length;
    this.syncSource();
    void this.audio.play();
  }

  prev(): void {
    if (this.tracks.length === 0) {
      return;
    }
    this.currentIndex = (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
    this.syncSource();
    void this.audio.play();
  }

  setVolume(value: number): void {
    this.audio.volume = Math.max(0, Math.min(1, value));
  }

  getVolume(): number {
    return this.audio.volume;
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  getTracks(): Track[] {
    return this.tracks;
  }

  destroy(): void {
    this.audio.pause();
    this.audio.src = '';
    this.revokeUrls();
    this.tracks = [];
  }

  private syncSource(): void {
    const track = this.tracks[this.currentIndex];
    this.audio.src = track?.url ?? '';
  }

  private revokeUrls(): void {
    this.tracks.forEach((track) => URL.revokeObjectURL(track.url));
  }
}
