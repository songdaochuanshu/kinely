"use client";

import { useState, type CSSProperties } from "react";

export interface AvatarStackMember {
  name: string;
  image?: string;
}

export interface AvatarStackCardProps {
  title?: string;
  maxVisible?: number;
  members?: readonly AvatarStackMember[];
  className?: string;
  style?: CSSProperties;
}

const sample: readonly AvatarStackMember[] = [
  { name: "Ari Chen" }, { name: "Mina Hassan" }, { name: "Leo Park" },
  { name: "Jules Costa" }, { name: "Noor Ali" }, { name: "Ellis Kim" },
];

const hidden: CSSProperties = {
  position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};

function Avatar({ name, image, index }: AvatarStackMember & { index: number }) {
  const [failed, setFailed] = useState<string>();
  const initials = name.trim().split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0] ?? "").join("").toLocaleUpperCase();
  return (
    <span aria-hidden="true" style={{
      display: "grid", placeItems: "center", position: "relative", width: 38, height: 38, borderRadius: "50%",
      overflow: "hidden", border: "2px solid Canvas", color: "CanvasText", fontSize: ".73em", fontWeight: 700,
      background: `color-mix(in srgb, Canvas 72%, hsl(${165 + 48 * index} 55% 55%))`,
    }}>
      <span>{initials || "?"}</span>
      {image && failed !== image && <img alt="" src={image} loading="lazy" onError={() => setFailed(image)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
    </span>
  );
}

export default function AvatarStackCard({
  title = "Review team", maxVisible = 4, members = sample, className, style,
}: AvatarStackCardProps) {
  const limit = Number.isFinite(maxVisible) ? Math.max(1, Math.min(8, Math.round(maxVisible))) : 4;
  const shown = members.slice(0, limit);
  const remaining = members.length - shown.length;

  return (
    <article className={className} style={{
      padding: 14, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)", borderRadius: 14, ...style,
    }}>
      <h3 style={{ fontSize: "1em", margin: "0 0 5px" }}>{title}</h3>
      {members.length ? <>
        <p style={{ fontSize: ".83em", margin: "0 0 8px" }}>{members.length} {members.length === 1 ? "member" : "members"}</p>
        <ul style={{ display: "flex", flexWrap: "wrap", alignItems: "center", rowGap: 4, padding: 0, margin: 0, listStyle: "none" }}>
          {shown.map((member, index) => <li key={index} title={member.name} style={{ marginInlineEnd: -6 }}>
            <Avatar {...member} index={index} /><span style={hidden}>{member.name}</span>
          </li>)}
          {remaining > 0 && <li style={{ marginInlineStart: 10, fontSize: ".83em", fontWeight: 650 }}>
            <span aria-hidden="true">+{remaining}</span>
            <span style={hidden}>{remaining} more: {members.slice(limit).map(member => member.name).join(", ")}</span>
          </li>}
        </ul>
      </> : <p style={{ margin: 0 }}>No members yet.</p>}
    </article>
  );
}
