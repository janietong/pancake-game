import React from "react";

export type Target = { start: number; end: number };

type Props = {
  running: boolean;
  score: number;
  msg?: string;
  progress: number;
  target: Target;
  onStart: () => void;
  onFlip: () => void;
  onReset: () => void;
};

export default function FlipItUI({
  running,
  score,
  msg = "",
  progress,
  target,
  onStart,
  onFlip,
  onReset,
}: Props) {
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>🥞 Flip It!</h1>

        <div style={styles.row}>
          <div>
            Score: <b>{score}</b>
          </div>
          <div style={{ color: "#666" }}>
            Target: {target.start}%–{target.end}%
          </div>
        </div>

        <div style={styles.barWrap}>
          <div
            style={{
              ...styles.target,
              left: `${target.start}%`,
              width: `${target.end - target.start}%`,
            }}
          />
          <div
            style={{
              ...styles.pointer,
              left: `${Math.min(100, Math.max(0, progress))}%`,
            }}
          />
        </div>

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
};
