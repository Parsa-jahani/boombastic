export class CameraService {
  private stream: MediaStream | null = null;

  async start(video: HTMLVideoElement): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('مرورگر به دوربین دسترسی ندارد.');
    }

    this.stop(video);

    this.stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 960 },
        height: { ideal: 540 },
        facingMode: 'user'
      },
      audio: false
    });

    video.srcObject = this.stream;
    video.muted = true;
    video.playsInline = true;
    await new Promise<void>((resolve) => {
      video.onloadedmetadata = () => resolve();
    });
    await video.play();
  }

  stop(video?: HTMLVideoElement): void {
    if (video) {
      video.pause();
      video.srcObject = null;
    }
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }

  isActive(): boolean {
    return this.stream !== null;
  }
}
