const SAMPLE_A =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const SAMPLE_B =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";

export const DEMO_SOURCES = {
  A: SAMPLE_A,
  B: SAMPLE_B,
} as const;

export function looksLikeHls(url: string): boolean {
  const lower = url.toLowerCase();
  return lower.includes(".m3u8") || lower.includes("m3u8");
}

export type AttachResult = {
  revoke?: () => void;
};

/** Attach a URL or blob URL to a video element, with HLS.js when needed. */
export async function attachSource(
  video: HTMLVideoElement,
  src: string | null,
): Promise<AttachResult> {
  let destroyHls: (() => void) | null = null;

  const cleanup = () => {
    destroyHls?.();
    destroyHls = null;
    video.removeAttribute("src");
    video.load();
  };

  cleanup();

  if (!src) {
    return { revoke: cleanup };
  }

  if (looksLikeHls(src)) {
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      return { revoke: cleanup };
    }

    const { default: Hls } = await import("hls.js");
    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hls.loadSource(src);
      hls.attachMedia(video);
      destroyHls = () => hls.destroy();
      return { revoke: cleanup };
    }
    throw new Error("HLS is not supported in this browser.");
  }

  video.src = src;
  return { revoke: cleanup };
}

export async function playSafely(video: HTMLVideoElement): Promise<void> {
  await video.play();
}
