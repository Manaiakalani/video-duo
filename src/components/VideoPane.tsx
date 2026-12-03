import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  attachSource,
  isVideoFile,
  normalizeRemoteMediaUrl,
} from "../lib/media";
import { FolderIcon, LinkIcon, SoundOffIcon, SoundOnIcon } from "./icons";

export type Side = "A" | "B";

type SourceMode = "file" | "url";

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
  const urlInputId = useId();
  const fileId = useId();
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [sourceMode, setSourceMode] = useState<SourceMode>(
    initialUrl ? "url" : "file",
  );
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

    setReady(false);
    // Only clear load errors when attaching a real source. Keep validation
    // messages (e.g. rejected YouTube URLs) when activeSrc is cleared to null.
    if (activeSrc) setError(null);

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

  // If native controls unmute this pane, claim exclusive audible focus.
  useEffect(() => {
    const video = localVideoRef.current;
    if (!video) return;
    const onVolume = () => {
      if (!video.muted && !hasSound) onRequestSound();
    };
    video.addEventListener("volumechange", onVolume);
    return () => video.removeEventListener("volumechange", onVolume);
  }, [hasSound, onRequestSound]);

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

    setSourceMode("url");
    setUrlDraft(checked.url);
    setActiveSrc(checked.url);
    setError(null);
  };

  const onSubmitUrl = (event: FormEvent) => {
    event.preventDefault();
    applyUrl(urlDraft);
  };

  const clearSource = () => {
    clearObjectUrl();
    setLocalFileName(null);
    setUrlDraft("");
    setActiveSrc(null);
    setError(null);
    setReady(false);
  };

  const onPickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so the same Photos/Files item can be re-selected on iOS.
    event.target.value = "";
    if (!file) return;

    if (!isVideoFile(file)) {
      setError("Pick a video from Photos or Files (MP4 / MOV / WebM / HLS).");
      return;
    }

    clearObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    objectUrlRef.current = objectUrl;
    setSourceMode("file");
    setLocalFileName(file.name || "Selected video");
    setUrlDraft("");
    setActiveSrc(objectUrl);
    setError(null);
  };

  const sourceSummary = localFileName
    ? localFileName
    : activeSrc && sourceMode === "url"
      ? urlDraft || activeSrc
      : null;

  return (
    <section
      className="pane"
      data-side={side}
      data-focus={hasSound ? "true" : "false"}
      aria-label={`Player ${label}`}
    >
      <div className="pane-header">
        <div className="pane-label">
          <span className="pane-index">{side}</span>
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
          controls={Boolean(activeSrc)}
          muted={!hasSound}
          onLoadedData={() => setReady(true)}
          onError={() => {
            if (activeSrc) setError("Could not play this source.");
          }}
        />
        {!activeSrc && (
          <div className="video-empty">
            <strong>Add a source</strong>
            <span>Local file or Media URL below</span>
          </div>
        )}
        {activeSrc && !ready && !error && (
          <div className="video-empty">
            <strong>Loading…</strong>
          </div>
        )}
      </div>

      <div className="pane-controls">
        <div
          className="source-tabs"
          role="tablist"
          aria-label={`Source type for ${label}`}
        >
          <button
            type="button"
            role="tab"
            className="source-tab"
            aria-selected={sourceMode === "file"}
            data-active={sourceMode === "file" ? "true" : "false"}
            onClick={() => setSourceMode("file")}
          >
            <FolderIcon />
            Local file
          </button>
          <button
            type="button"
            role="tab"
            className="source-tab"
            aria-selected={sourceMode === "url"}
            data-active={sourceMode === "url" ? "true" : "false"}
            onClick={() => setSourceMode("url")}
          >
            <LinkIcon />
            Media URL
          </button>
        </div>

        {sourceMode === "file" ? (
          <div className="source-panel" role="tabpanel">
            {/*
              iOS Safari: do not use display:none on file inputs.
              Overlay an opacity-0 input so Photos / Files pickers open from the tap target.
              accept=video/* keeps the Photos library + Browse path; avoid capture= so camera is optional.
            */}
            <label className="file-btn file-btn-block" htmlFor={fileId}>
              <FolderIcon />
              <span className="file-btn-copy">
                <strong>Choose video</strong>
                <span>Photos or Files on iPhone, or any local video on desktop</span>
              </span>
              <input
                id={fileId}
                type="file"
                accept="video/*,video/mp4,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm,.m3u8"
                onChange={onPickFile}
              />
            </label>
          </div>
        ) : (
          <form
            className="source-panel"
            role="tabpanel"
            onSubmit={onSubmitUrl}
          >
            <label className="visually-hidden" htmlFor={urlInputId}>
              Direct media URL for {label}
            </label>
            <div className="source-row">
              <input
                id={urlInputId}
                type="url"
                inputMode="url"
                enterKeyHint="go"
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="url"
                spellCheck={false}
                placeholder="https://… .mp4 or .m3u8"
                value={urlDraft}
                onChange={(e) => {
                  setLocalFileName(null);
                  setUrlDraft(e.target.value);
                }}
              />
              <button type="submit" className="action-btn">
                Load URL
              </button>
            </div>
            {error && (
              <p className="source-hint">
                Direct https MP4 or HLS only. Catalog pages are rejected.
              </p>
            )}
          </form>
        )}

        {sourceSummary && (
          <div className="source-meta">
            <p className="source-active" title={sourceSummary}>
              Loaded: {sourceSummary}
            </p>
            <button type="button" className="linkish" onClick={clearSource}>
              Clear
            </button>
          </div>
        )}

        {error && <p className="error-text">{error}</p>}
      </div>
    </section>
  );
}
