// Short public test clips (Google gtv sample bucket returns 403 as of 2026-12).
const SAMPLE_A =
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4";
const SAMPLE_B =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const DEMO_SOURCES = {
  A: SAMPLE_A,
  B: SAMPLE_B,
} as const;

export function looksLikeHls(url: string): boolean {
  const lower = url.toLowerCase();
  return lower.includes(".m3u8") || lower.includes("m3u8");
}

/** User-pasted remote URLs: https preferred; http allowed; reject other schemes. */
export function normalizeRemoteMediaUrl(
  raw: string,
): { ok: true; url: string } | { ok: false; reason: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, reason: "Enter an https (or http) media URL." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: "Enter a valid https (or http) media URL." };
  }

  if (parsed.protocol === "https:" || parsed.protocol === "http:") {
    return { ok: true, url: parsed.href };
  }

  return {
    ok: false,
    reason: "Only http(s) media URLs are allowed — not javascript:, data:, or file:.",
  };
}

/** Sources the player may attach: remote http(s) or blob: from the local file picker. */
export function isAllowedPlayableSrc(src: string): boolean {
  try {
    const parsed = new URL(src);
    return (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "blob:"
    );
  } catch {
    return false;
  }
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

  if (!isAllowedPlayableSrc(src)) {
    throw new Error(
      "Blocked source scheme. Use https/http media URLs or a local video file.",
    );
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
