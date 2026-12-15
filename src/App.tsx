import { useCallback, useRef, useState } from "react";
import { VideoPane, type Side } from "./components/VideoPane";
import { PauseIcon, PlayIcon } from "./components/icons";
import { DEMO_SOURCES, playSafely } from "./lib/media";
import "./index.css";

type SoundFocus = Side | null;

export default function App() {
  const videoA = useRef<HTMLVideoElement | null>(null);
  const videoB = useRef<HTMLVideoElement | null>(null);
  const [soundFocus, setSoundFocus] = useState<SoundFocus>(null);
  const [demoNonce, setDemoNonce] = useState(0);
  const [transportNote, setTransportNote] = useState(
    "Load sources on each pane, Play both, then tap Sound for the side you want to hear.",
  );
  const useDemo = demoNonce > 0;

  const applyExclusiveMute = useCallback((focus: SoundFocus) => {
    const a = videoA.current;
    const b = videoB.current;
    if (a) a.muted = focus !== "A";
    if (b) b.muted = focus !== "B";
  }, []);

  const requestSound = (side: Side) => {
    setSoundFocus((prev) => {
      const next: SoundFocus = prev === side ? null : side;
      // Apply immediately so the user gesture can unmute within Safari's window.
      applyExclusiveMute(next);
      if (next) {
        const video = next === "A" ? videoA.current : videoB.current;
        if (video && video.paused && video.src) {
          void playSafely(video).catch(() => {
            setTransportNote(
              "Tap Play on that pane (or Play both) after choosing Sound. Safari needs a gesture.",
            );
          });
        }
        setTransportNote(
          `Soundtrack: ${next}. The other pane stays muted. iPhone Safari allows one audible video at a time.`,
        );
      } else {
        setTransportNote("Both panes muted. Video can still play on both sides.");
      }
      return next;
    });
  };

  const playBoth = async () => {
    applyExclusiveMute(soundFocus);
    const players = [videoA.current, videoB.current].filter(
      (v): v is HTMLVideoElement => Boolean(v?.src),
    );
    if (players.length === 0) {
      setTransportNote("Add a source to at least one pane first.");
      return;
    }

    // Mute both first so Safari can start both visual streams, then restore focus.
    for (const video of players) {
      video.muted = true;
    }

    const results = await Promise.allSettled(players.map((v) => playSafely(v)));
    applyExclusiveMute(soundFocus);

    const failed = results.some((r) => r.status === "rejected");
    if (failed) {
      setTransportNote(
        "Playback needed another tap. Use each pane’s controls if a side stayed paused.",
      );
    } else if (soundFocus) {
      setTransportNote(
        `Playing both. Sound on ${soundFocus} only: exclusive focus for Safari.`,
      );
    } else {
      setTransportNote(
        "Playing both muted. Tap Sound on a side when you want audio.",
      );
    }
  };

  const pauseBoth = () => {
    videoA.current?.pause();
    videoB.current?.pause();
    setTransportNote("Paused both.");
  };

  const loadDemo = () => {
    setDemoNonce((n) => n + 1);
    setSoundFocus(null);
    applyExclusiveMute(null);
    setTransportNote("Demo clips loaded. Play both, then pick a Sound side.");
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand">Video Duo</h1>
        <p className="honest-note">
          Two panes. <strong>One soundtrack</strong> at a time on iPhone Safari:
          both can show video muted.
        </p>
      </header>

      <main className="stage">
        <VideoPane
          key={`A-${demoNonce}`}
          side="A"
          label="Pane A"
          hasSound={soundFocus === "A"}
          onRequestSound={() => requestSound("A")}
          videoRef={(el) => {
            videoA.current = el;
          }}
          initialUrl={useDemo ? DEMO_SOURCES.A : ""}
        />
        <VideoPane
          key={`B-${demoNonce}`}
          side="B"
          label="Pane B"
          hasSound={soundFocus === "B"}
          onRequestSound={() => requestSound("B")}
          videoRef={(el) => {
            videoB.current = el;
          }}
          initialUrl={useDemo ? DEMO_SOURCES.B : ""}
        />
      </main>

      <footer className="transport" aria-label="Playback controls">
        <div className="transport-actions">
          <button
            type="button"
            className="action-btn primary"
            onClick={playBoth}
            aria-label="Play both panes"
          >
            <PlayIcon />
            Play both
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={pauseBoth}
            aria-label="Pause both panes"
          >
            <PauseIcon />
            Pause both
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={loadDemo}
            aria-label="Load demo clips into both panes"
          >
            Load demo clips
          </button>
        </div>
        <p className="transport-hint" role="status" aria-live="polite">
          {transportNote}
        </p>
      </footer>

      <p className="site-foot">
        <span>Client-only player</span>
        <span>No dual-audio promise</span>
        <span>No YouTube downloader</span>
        <a href={`${import.meta.env.BASE_URL}privacy.html`}>Privacy</a>
        <a
          href="https://github.com/Manaiakalani/video-duo"
          rel="noreferrer"
          target="_blank"
        >
          Source
        </a>
      </p>
    </div>
  );
}
