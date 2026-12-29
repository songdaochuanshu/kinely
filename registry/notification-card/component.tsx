"use client";

import { useState, type CSSProperties } from "react";

export interface NotificationCardProps {
  title?: string;
  message?: string;
  tone?: "info" | "success" | "warning";
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
  style?: CSSProperties;
}

const tones = {
  info: { label: "Info", color: "#3279d1" },
  success: { label: "Success", color: "#218465" },
  warning: { label: "Warning", color: "#a15e0e" },
};

export default function NotificationCard({
  title = "Export ready", message = "Your reports are ready to download.", tone = "success",
  dismissible = true, onDismiss, className, style,
}: NotificationCardProps) {
  const [dismissed, setDismissed] = useState(false);
  const appearance = tones[tone] ?? tones.info;
  const hidden = dismissible && dismissed;
  return (
    <article className={className} style={{
      padding: 16, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      border: "1px solid color-mix(in srgb, currentColor 22%, transparent)",
      borderInlineStart: `4px solid ${appearance.color}`, borderRadius: 12,
      background: `color-mix(in srgb, ${appearance.color} 12%, transparent)`, ...style,
    }}>
      <div style={{ display: "grid" }}>
        <div aria-hidden={hidden || undefined} style={{ gridArea: "1 / 1", visibility: hidden ? "hidden" : "visible" }}>
          <p style={{ margin: "0 0 4px", fontSize: ".77em", fontWeight: 680 }}>{appearance.label}</p>
          <h3 style={{ margin: "0 0 4px", fontSize: "1.06em" }}>{title}</h3>
          <p style={{ margin: 0 }}>{message}</p>
        </div>
        <p role="status" style={{ gridArea: "1 / 1", margin: 0 }}>{hidden ? "Notice dismissed." : ""}</p>
      </div>
      {dismissible && (
        <button type="button" onClick={() => {
          setDismissed(!dismissed);
          if (!dismissed) onDismiss?.();
        }} style={{
          marginTop: 10, padding: "5px 10px", background: "transparent", font: "inherit",
          color: "inherit", border: "1px solid currentColor", borderRadius: 7, cursor: "pointer",
        }}>
          {dismissed ? "Restore notice" : "Dismiss notice"}
        </button>
      )}
    </article>
  );
}
