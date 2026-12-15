import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  attachSource,
  isVideoFile,
  normalizeRemoteMediaUrl,
  VIDEO_FILE_ACCEPT,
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
  const filePanelId = useId();
  const urlPanelId = useId();
  const errorId = useId();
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
      setError(
        "Paste an https media URL (.mp4 or .m3u8). http works only when https is unavailable.",
      );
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
    const input = event.target;
    const file = input.files?.[0];
    // Reset so the same Photos/Files item can be re-selected on iOS.
    input.value = "";
    if (!file) return;

    if (!isVideoFile(file)) {
      setError(
        "Choose a video from Photos or Files (MP4, MOV, M4V, WebM, or HLS).",
      );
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

  const onSourceTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setSourceMode((prev) => (prev === "file" ? "url" : "file"));
  };

  const sourceSummary = localFileName
    ? localFileName
    : activeSrc && sourceMode === "url"
      ? urlDraft || activeSrc
      : null;

  const urlGuidance =
    "Prefer https links to a direct .mp4 or .m3u8 file. Catalog pages (YouTube and similar) are rejected.";

  return (
    <section
      className="pane"
      data-side={side}
      data-focus={hasSound ? "true" : "false"}
      aria-label={`Player ${label}`}
    >
      <div className="pane-header">
        <div className="pane-label">
          <span className="pane-index" aria-hidden="true">
            {side}
          </span>
          <span className="pane-title">{label}</span>
        </div>
        <button
          type="button"
          className="sound-btn"
          data-on={hasSound ? "true" : "false"}
          aria-pressed={hasSound}
          aria-label={
            hasSound
              ? `${label}: soundtrack on. Tap to mute this pane.`
              : `${label}: muted. Tap for exclusive soundtrack.`
          }
          onClick={onRequestSound}
        >
          {hasSound ? <SoundOnIcon /> : <SoundOffIcon />}
          <span aria-hidden="true">{hasSound ? "Sound on" : "Sound"}</span>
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
            if (activeSrc) {
              setError(
                sourceMode === "url"
                  ? "Could not play this URL. Confirm it is a direct https .mp4 or .m3u8 and allows embedding."
                  : "Could not play this file. Try another export (MP4 / MOV) from Photos or Files.",
              );
            }
          }}
        />
        {!activeSrc && (
          <div className="video-empty">
            <strong>Add a source</strong>
            <span>Local file or Media URL below</span>
          </div>
        )}
        {activeSrc && !ready && !error && (
          <div className="video-empty" role="status">
            <strong>Loading…</strong>
          </div>
        )}
      </div>

      <div className="pane-controls">
        <div
          className="source-tabs"
          role="tablist"
          aria-label={`Source type for ${label}`}
          onKeyDown={onSourceTabKeyDown}
        >
          <button
            type="button"
            role="tab"
            id={`${fileId}-tab`}
            className="source-tab"
            aria-selected={sourceMode === "file"}
            aria-controls={filePanelId}
            tabIndex={sourceMode === "file" ? 0 : -1}
            data-active={sourceMode === "file" ? "true" : "false"}
            onClick={() => setSourceMode("file")}
          >
            <FolderIcon />
            Local file
          </button>
          <button
            type="button"
            role="tab"
            id={`${urlInputId}-tab`}
            className="source-tab"
            aria-selected={sourceMode === "url"}
            aria-controls={urlPanelId}
            tabIndex={sourceMode === "url" ? 0 : -1}
            data-active={sourceMode === "url" ? "true" : "false"}
            onClick={() => setSourceMode("url")}
          >
            <LinkIcon />
            Media URL
          </button>
        </div>

        {sourceMode === "file" ? (
          <div
            className="source-panel"
            role="tabpanel"
            id={filePanelId}
            aria-labelledby={`${fileId}-tab`}
          >
            {/*
              iOS Safari file picking:
              - Never display:none / visibility:hidden / zero-size inputs.
              - Opacity-0 overlay on a sized hit target opens Photos / Files / Browse.
              - Avoid capture= so the camera is optional, not forced.
              - Prefer a div hit target (not <label>) so iOS does not double-fire label+input.
              - pointer-events:none on chrome so every tap hits the real <input type=file>.
            */}
            <div className="file-btn file-btn-block">
              <span className="file-btn-chrome" aria-hidden="true">
                <FolderIcon />
                <span className="file-btn-copy">
                  <strong>Choose video</strong>
                  <span>
                    Photos, Files, or Browse on iPhone · any local video on
                    desktop
                  </span>
                </span>
              </span>
              <input
                id={fileId}
                type="file"
                accept={VIDEO_FILE_ACCEPT}
                aria-label={`Choose a local video for ${label} from Photos or Files`}
                aria-describedby={`${fileId}-hint`}
                aria-invalid={error && sourceMode === "file" ? true : undefined}
                aria-errormessage={
                  error && sourceMode === "file" ? errorId : undefined
                }
                onChange={onPickFile}
              />
            </div>
            <p id={`${fileId}-hint`} className="source-guide">
              Safari may offer Photo Library, Take Video, or Browse. Video Duo
              never forces the camera.
            </p>
          </div>
        ) : (
          <form
            className="source-panel"
            role="tabpanel"
            id={urlPanelId}
            aria-labelledby={`${urlInputId}-tab`}
            onSubmit={onSubmitUrl}
          >
            <label className="visually-hidden" htmlFor={urlInputId}>
              Direct https media URL for {label}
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
                aria-invalid={error && sourceMode === "url" ? true : undefined}
                aria-errormessage={
                  error && sourceMode === "url" ? errorId : undefined
                }
                aria-describedby={`${urlInputId}-guide`}
                onChange={(e) => {
                  setLocalFileName(null);
                  setUrlDraft(e.target.value);
                  if (error) setError(null);
                }}
              />
              <button type="submit" className="action-btn">
                Load URL
              </button>
            </div>
            <p id={`${urlInputId}-guide`} className="source-guide">
              {urlGuidance}
            </p>
          </form>
        )}

        {sourceSummary && (
          <div className="source-meta">
            <p className="source-active" title={sourceSummary}>
              Loaded: {sourceSummary}
            </p>
            <button
              type="button"
              className="linkish"
              onClick={clearSource}
              aria-label={`Clear source on ${label}`}
            >
              Clear
            </button>
          </div>
        )}

        {error && (
          <p id={errorId} className="error-text" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
