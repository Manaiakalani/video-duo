import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { attachSource, normalizeRemoteMediaUrl } from "../lib/media";
import { FolderIcon, SoundOffIcon, SoundOnIcon } from "./icons";

export type Side = "A" | "B";

function fileLabel(name: string) {
  return name || "Local file";
}

type VideoPaneProps = {
  side: Side;
  label: string;
  hasSound: boolean;
  onRequestSound: () => void;
  videoRef: (el: HTMLVideoElement | null) => void;
  initialUrl?: string;
};

export function VideoPane({
  side,
  label,
  hasSound,
  onRequestSound,
  videoRef,
  initialUrl = "",
}: VideoPaneProps) {
  const inputId = useId();
  const fileId = useId();
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [urlDraft, setUrlDraft] = useState(initialUrl);
  const [localFileName, setLocalFileName] = useState<string | null>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(
    initialUrl || null,
  );
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = localVideoRef.current;
    if (!video) return;

    let cancelled = false;
    let revokeAttach: (() => void) | undefined;

    setError(null);
    setReady(false);

    void (async () => {
      try {
        const result = await attachSource(video, activeSrc);
        if (cancelled) {
          result.revoke?.();
          return;
        }
        revokeAttach = result.revoke;
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load source.",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      revokeAttach?.();
    };
  }, [activeSrc]);

  useEffect(() => {
    const video = localVideoRef.current;
    if (!video) return;
    video.muted = !hasSound;
    video.volume = 1;
  }, [hasSound]);

  // Revoke blob URLs when the pane unmounts (e.g. demo remount via key change).
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const setVideoNode = (el: HTMLVideoElement | null) => {
    localVideoRef.current = el;
    videoRef(el);
  };

  const clearObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const applyUrl = (raw: string) => {
    const next = raw.trim();
    clearObjectUrl();
    setLocalFileName(null);
    if (!next) {
      setActiveSrc(null);
      setUrlDraft("");
      setError(null);
      return;
    }

    const checked = normalizeRemoteMediaUrl(next);
    if (!checked.ok) {
      setUrlDraft(next);
      setActiveSrc(null);
      setError(checked.reason);
      return;
    }

    setUrlDraft(checked.url);
    setActiveSrc(checked.url);
    setError(null);
  };

  const onSubmitUrl = (event: FormEvent) => {
    event.preventDefault();
    applyUrl(urlDraft);
  };

  const onPickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("video/") && !/\.(mp4|m4v|mov|webm|m3u8)$/i.test(file.name)) {
      setError("Pick a video file (MP4 / MOV / WebM / HLS).");
      return;
    }

    clearObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setLocalFileName(file.name);
    setUrlDraft(file.name);
    setActiveSrc(objectUrl);
    setError(null);
  };

  return (
    <section
      className="pane"
      data-side={side}
      data-focus={hasSound ? "true" : "false"}
      aria-label={`Player ${label}`}
    >
      <div className="pane-header">
        <div className="pane-label">
          <span className="pane-dot" aria-hidden="true" />
          {label}
        </div>
        <button
          type="button"
          className="sound-btn"
          data-on={hasSound ? "true" : "false"}
          aria-pressed={hasSound}
          onClick={onRequestSound}
        >
          {hasSound ? <SoundOnIcon /> : <SoundOffIcon />}
          {hasSound ? "Sound on" : "Sound"}
        </button>
      </div>

      <div className="video-shell">
        <video
          ref={setVideoNode}
          playsInline
          preload="metadata"
          controls
          muted={!hasSound}
          onLoadedData={() => setReady(true)}
          onError={() => {
            if (activeSrc) setError("Could not play this source.");
          }}
        />
        {!activeSrc && (
          <div className="video-empty">
            <strong>Add a source</strong>
            <span>MP4 or HLS URL, or a local file</span>
          </div>
        )}
        {activeSrc && !ready && !error && (
          <div className="video-empty">
            <strong>Loading…</strong>
          </div>
        )}
      </div>

      <div className="pane-controls">
        <form className="source-row" onSubmit={onSubmitUrl}>
          <label className="visually-hidden" htmlFor={inputId}>
            Video URL for {label}
          </label>
          <input
            id={inputId}
            type="text"
            inputMode="url"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="https://… .mp4 or .m3u8"
            value={localFileName ? fileLabel(localFileName) : urlDraft}
            onChange={(e) => {
              setLocalFileName(null);
              setUrlDraft(e.target.value);
            }}
          />
          <button type="submit" className="action-btn">
            Load
          </button>
        </form>

        <div className="action-row">
          <label className="file-btn" htmlFor={fileId}>
            <FolderIcon />
            Local file
            <input
              id={fileId}
              type="file"
              accept="video/*,.mp4,.m4v,.mov,.webm,.m3u8"
              onChange={onPickFile}
            />
          </label>
        </div>

        {error && <p className="error-text">{error}</p>}
      </div>
    </section>
  );
}
