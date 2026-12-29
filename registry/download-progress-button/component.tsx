"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface DownloadProgressButtonProps {
  label?: string;
  onDownload?: (reportProgress: (percent: number) => void, signal: AbortSignal) => Promise<void>;
  className?: string;
  style?: CSSProperties;
}

export default function DownloadProgressButton({
  label = "Download report", onDownload, className, style,
}: DownloadProgressButtonProps) {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "failed">("idle");
  const [percent, setPercent] = useState<number>();
  const request = useRef<AbortController>(null);
  useEffect(() => () => request.current?.abort(), []);

  const start = async () => {
    if (!onDownload || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPercent(undefined);
    setStatus("running");

    try {
      await onDownload((value) => {
        if (!controller.signal.aborted && request.current === controller && Number.isFinite(value)) {
          setPercent(Math.min(100, Math.max(0, value)));
        }
      }, controller.signal);
      if (!controller.signal.aborted) {
        setPercent(100);
        setStatus("done");
      }
    } catch {
      if (!controller.signal.aborted) setStatus("failed");
    } finally {
      if (request.current === controller) request.current = null;
    }
  };

  return (
    <div className={className} style={{ width: "min(100%, 16rem)", minWidth: 0, overflowWrap: "anywhere", ...style }}>
      <button type="button" onClick={() => void start()} disabled={!onDownload} aria-disabled={status === "running" || undefined}
        style={{
          width: "100%", font: "inherit", color: "inherit", background: "transparent", cursor: "pointer",
          padding: "8px 13px", borderRadius: 9, border: "1px solid currentColor", overflowWrap: "anywhere",
        }}>
        {label}
      </button>
      <div style={{ height: "1.2rem", display: "grid", alignItems: "center" }}>
        {status === "running" && <progress aria-label="Download progress" max={100} value={percent}
          style={{ width: "100%", accentColor: "currentColor" }} />}
      </div>
      <p role="status" style={{ margin: 0, minHeight: "1.45em", fontSize: ".82em" }}>
        {status === "running" && "Downloading…"}
        {status === "done" && "Download complete."}
        {status === "failed" && "Download failed. Try again."}
      </p>
    </div>
  );
}
