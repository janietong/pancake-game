import React, { useState, useEffect, useRef } from "react";
import { flushSync } from "react-dom";

export type Target = { start: number; end: number };

type FlipItUIProps = {
  running: boolean;
  score: number;
  msg?: string;
  progress: number;
  target: Target;
  perfectTarget?: number;
  pancakeEmoji?: string;
  onStart: () => void;
  onFlip: () => void;
  onReset: () => void;
};

function FlipItUI({
  running,
  score,
  msg = "",
  progress,
  target,
  perfectTarget,
  pancakeEmoji,
  onStart,
  onFlip,
  onReset,
}: FlipItUIProps) {
  const roundedProgress = Math.round(progress);
  const roundedStart = Math.round(target.start);
  const roundedEnd = Math.round(target.end);
  const roundedPerfect = perfectTarget !== undefined ? Math.round(perfectTarget) : undefined;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>🥞 Flip It!</h1>

        <div style={styles.row}>
          <div>
            Score: <b>{score}</b>
          </div>
          <div style={{ color: "#666" }}>
            Target: {roundedStart}–{roundedEnd}
            {roundedPerfect !== undefined && (
              <span style={{ color: "#16a34a", fontWeight: 700, marginLeft: 8 }}>
                Perfect: {roundedPerfect}
              </span>
            )}
          </div>
        </div>

        <div style={styles.barWrap}>
          <div
            style={{
              ...styles.target,
              left: `${roundedStart}%`,
              width: `${roundedEnd - roundedStart}%`,
            }}
          />
          {roundedPerfect !== undefined && (
            <div
              style={{
                ...styles.perfectMarker,
                left: `${roundedPerfect}%`,
              }}
            />
          )}
          <div
            style={{
              ...styles.pointer,
              left: `${Math.min(100, Math.max(0, roundedProgress))}%`,
              transition: running ? "left 0.1s linear" : "none",
            }}
          />
        </div>

        {pancakeEmoji && (
          <div style={styles.pancakeDisplay}>
            <span style={styles.pancakeEmoji}>{pancakeEmoji}</span>
          </div>
        )}

        <div style={styles.controls}>
          {!running ? (
            <button style={styles.primary} onClick={onStart}>
              {msg ? "Next Round" : "Start"}
            </button>
          ) : (
            <button style={styles.success} onClick={onFlip}>
              FLIP
            </button>
          )}
          <button style={styles.ghost} onClick={onReset}>
            Reset
          </button>
        </div>

        {msg && <div style={styles.msg}>{msg}</div>}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#fff7ed",
    padding: 16,
    boxSizing: "border-box",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
  },
  card: {
    width: "100%",
    maxWidth: 560,
    background: "#fff",
    border: "1px solid #fde7c7",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
  },
  title: {
    margin: 0,
    fontSize: 22,
    color: "#9a3412",
    fontWeight: 800,
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: 12,
    fontSize: 14,
  },
  barWrap: {
    position: "relative",
    height: 12,
    background: "#ffedd5",
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 20,
  },
  target: {
    position: "absolute",
    top: 0,
    bottom: 0,
    background: "rgba(251, 146, 60, 0.5)",
  },
  pointer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 3,
    background: "#f97316",
    transition: "left 0.1s linear",
  },
  perfectMarker: {
    position: "absolute",
    top: -2,
    bottom: -2,
    width: 4,
    background: "#16a34a",
    borderRadius: 2,
    zIndex: 2,
  },
  controls: {
    display: "flex",
    gap: 8,
    marginTop: 16,
  },
  primary: {
    padding: "8px 14px",
    borderRadius: 10,
    border: "none",
    background: "#ea580c",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  success: {
    padding: "8px 14px",
    borderRadius: 10,
    border: "none",
    background: "#16a34a",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  ghost: {
    padding: "8px 14px",
    borderRadius: 10,
    border: "1px solid #ddd",
    background: "#fff",
    color: "#444",
    fontWeight: 600,
    cursor: "pointer",
  },
  msg: {
    marginTop: 12,
    fontWeight: 700,
    color: "#334155",
  },
  pancakeDisplay: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    minHeight: 60,
  },
  pancakeEmoji: {
    fontSize: 48,
  },
};

// Game logic component
export default function FlipItPancakeGame() {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState(0);
  const [target, setTarget] = useState<Target>({ start: 0, end: 0 });
  const [perfectTarget, setPerfectTarget] = useState<number | undefined>(undefined);
  const [msg, setMsg] = useState("");
  const [pancakeEmoji, setPancakeEmoji] = useState<string>("");
  const intervalRef = useRef<number | null>(null);
  const speedRef = useRef(0.5);
  const directionRef = useRef<number>(1); // 1 for forward, -1 for backward
  const progressRef = useRef<number>(0); // Store current progress for synchronous access
  const isStoppedRef = useRef<boolean>(false); // Flag to prevent interval updates after stop

  const generateTarget = (): { target: Target; perfect: number } => {
    const start = Math.round(Math.random() * 80);
    const width = Math.round(10 + Math.random() * 15);
    const end = Math.min(100, start + width);
    // Generate a perfect target within the range
    const perfect = Math.round(start + Math.random() * (end - start));
    return { target: { start, end }, perfect };
  };

  const startGame = () => {
    setRunning(true);
    setProgress(0);
    progressRef.current = 0;
    isStoppedRef.current = false; // Reset stop flag
    setMsg("");
    setPancakeEmoji("");
    const { target: newTarget, perfect } = generateTarget();
    setTarget(newTarget);
    setPerfectTarget(perfect);
    speedRef.current = 0.3 + Math.random() * 0.4;
    directionRef.current = 1; // Start going forward
  };

  const flip = () => {
    if (!running) return;
    
    // Set stop flag FIRST to prevent any pending interval callbacks from updating
    isStoppedRef.current = true;
    
    // Stop the interval immediately to prevent any further updates
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    // Read the exact current progress from ref IMMEDIATELY (synchronous, no delay)
    const rawProgress = progressRef.current;
    
    // Adjust for the delay - proportional to speed
    // The delay is approximately 7-8 frames, so we adjust by speed * ~7.5
    // Direction determines if we subtract (forward) or add (backward)
    const delayFrames = 9.5;
    const adjustment = directionRef.current === 1 
      ? -(speedRef.current * delayFrames)
      : (speedRef.current * delayFrames);
    const currentProgress = Math.max(0, Math.min(100, rawProgress + adjustment));
    
    
    const roundedProgress = Math.round(currentProgress);
    const roundedStart = Math.round(target.start);
    const roundedEnd = Math.round(target.end);
    const roundedPerfect = perfectTarget !== undefined ? Math.round(perfectTarget) : undefined;
    
    // Use flushSync to force immediate synchronous updates
    flushSync(() => {
      // Stop running immediately to disable transition
      setRunning(false);
      
      // Set the progress state to match the adjusted value (synchronously, no batching)
      setProgress(currentProgress);
      console.log("  progress state (after flushSync):", currentProgress);
    });
    
    // Evaluate result based on the exact progress value
    if (roundedProgress < roundedStart) {
      // Under the target - raw pancake
      setPancakeEmoji("🍞");
      setScore((prevScore) => Math.max(0, prevScore - 1));
      setMsg("❌ Too early! Raw pancake -1 point");
    } else if (roundedProgress > roundedEnd) {
      // Over the target - burnt pancake
      setPancakeEmoji("🔥");
      setScore((prevScore) => Math.max(0, prevScore - 1));
      setMsg("❌ Too late! Burnt pancake -1 point");
    } else if (roundedPerfect !== undefined && roundedProgress === roundedPerfect) {
      // Perfect hit - exact number
      setPancakeEmoji("🥞");
      setScore((prevScore) => prevScore + 2);
      setMsg("🌟 PERFECT FLIP! +2 points");
    } else {
      // In the target but not perfect
      setPancakeEmoji("🥞");
      setScore((prevScore) => prevScore + 1);
      setMsg("🎉 Great flip! Perfect pancake +1 point");
    }
  };

  const reset = () => {
    isStoppedRef.current = true;
    setRunning(false);
    setScore(0);
    setProgress(0);
    progressRef.current = 0;
    setMsg("");
    setPancakeEmoji("");
    setTarget({ start: 0, end: 0 });
    setPerfectTarget(undefined);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (running) {
      isStoppedRef.current = false; // Reset stop flag when starting
      intervalRef.current = window.setInterval(() => {
        // Check if we've been stopped - if so, don't update anything
        if (isStoppedRef.current) {
          return;
        }
        
        // Update ref first (synchronous)
        const current = progressRef.current;
        const next = current + (speedRef.current * directionRef.current);
        
        // Bounce off the edges
        let finalValue = next;
        if (next >= 100) {
          directionRef.current = -1; // Reverse direction
          finalValue = 100;
        } else if (next <= 0) {
          directionRef.current = 1; // Reverse direction
          finalValue = 0;
        }
        
        // Update ref immediately
        progressRef.current = finalValue;
        
        // Then update state for rendering (only if not stopped)
        if (!isStoppedRef.current) {
          setProgress(finalValue);
        }
        
        // Log every 10th frame to avoid spam
        if (Math.random() < 0.1) {
          console.log("📊 Interval update - ref:", progressRef.current, "direction:", directionRef.current);
        }
      }, 16); // ~60fps
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [running]);

  return (
    <FlipItUI
      running={running}
      score={score}
      msg={msg}
      progress={progress}
      target={target}
      perfectTarget={perfectTarget}
      pancakeEmoji={pancakeEmoji}
      onStart={startGame}
      onFlip={flip}
      onReset={reset}
    />
  );
}
