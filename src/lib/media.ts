/** Self-hosted short demos under public/demos (same origin as the app). */
export function demoSources(
  baseUrl: string = import.meta.env?.BASE_URL || "/",
) {
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return {
    A: `${base}demos/demo-a.mp4`,
    B: `${base}demos/demo-b.mp4`,
  } as const;
}

export const DEMO_SOURCES = demoSources();

export function looksLikeHls(url: string): boolean {
  const lower = url.toLowerCase();
  return lower.includes(".m3u8") || lower.includes("application/vnd.apple.mpegurl");
}

const PAGE_HOST_HINT =
  /\b(youtube\.com|youtu\.be|music\.youtube\.com|vimeo\.com|netflix\.com|twitch\.tv|dailymotion\.com)\b/i;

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

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      reason:
        "Only http(s) media URLs are allowed — not javascript:, data:, or file:.",
    };
  }

  if (PAGE_HOST_HINT.test(parsed.hostname)) {
    return {
      ok: false,
      reason:
        "Paste a direct media file or HLS playlist URL (.mp4 / .m3u8). Video Duo does not load YouTube or other catalog pages.",
    };
  }

  return { ok: true, url: parsed.href };
}

/** Sources the player may attach: remote http(s), same-origin paths, or blob: from the file picker. */
export function isAllowedPlayableSrc(src: string): boolean {
  try {
    const parsed = new URL(src, "https://video-duo.local");
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "blob:"
    ) {
      return true;
    }
    // Relative / root-absolute same-origin demo paths (e.g. /video-duo/demos/demo-a.mp4).
    if (src.startsWith("/") || src.startsWith("./")) {
      return true;
    }
    return false;
  } catch {
    return src.startsWith("/") || src.startsWith("./");
  }
}

export function isVideoFile(file: File): boolean {
  if (file.type.startsWith("video/")) return true;
  // iOS Photos/Files often omit MIME; fall back to common extensions.
  return /\.(mp4|m4v|mov|webm|m3u8|mpeg|mpg|avi|mkv)$/i.test(file.name);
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
