"use client";

import type { CSSProperties } from "react";

export interface ChatBubbleMessage {
  id: string;
  author: string;
  text: string;
  side?: "start" | "end";
  time?: string;
}

export interface ChatBubbleCardProps {
  title?: string;
  messages?: readonly ChatBubbleMessage[];
  showTimes?: boolean;
  className?: string;
  style?: CSSProperties;
}

const sample: readonly ChatBubbleMessage[] = [
  { id: "1", author: "Alex", text: "Is the print proof ready?", time: "10:14" },
  { id: "2", author: "Mina", text: "Yes. It is on the cutting table.", side: "end", time: "10:16" },
];

export default function ChatBubbleCard({
  title = "Studio chat", messages = sample, showTimes = true, className, style,
}: ChatBubbleCardProps) {
  return (
    <article className={className} style={{
      minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere", borderRadius: 12, padding: 11,
      border: "1px solid color-mix(in srgb, currentColor 25%, transparent)", ...style,
    }}>
      <h3 style={{ margin: "0 0 7px", fontSize: "1em" }}>{title}</h3>
      {messages.length ? <ol style={{ display: "grid", gap: 6, padding: 0, margin: 0, listStyle: "none" }}>
        {messages.map(({ id, author, text, side, time }) => <li key={id} style={{
          justifySelf: side === "end" ? "end" : "start", maxWidth: "91%", minWidth: 0, padding: "5px 8px",
          borderRadius: side === "end" ? "9px 9px 3px 9px" : "9px 9px 9px 3px",
          background: side === "end" ? "color-mix(in srgb, Canvas 78%, #559680)"
            : "color-mix(in srgb, Canvas 92%, CanvasText)", color: "CanvasText",
        }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 6px", alignItems: "baseline", fontSize: ".74em" }}>
            <strong>{author}</strong>{showTimes && time && <span>{time}</span>}
          </div>
          <p style={{ margin: 0, fontSize: ".84em" }}>{text}</p>
        </li>)}
      </ol> : <p style={{ margin: 0 }}>No messages yet.</p>}
    </article>
  );
}
