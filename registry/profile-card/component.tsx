"use client";

import { useState, type CSSProperties } from "react";

export interface ProfileCardProps {
  name?: string;
  role?: string;
  bio?: string;
  avatar?: string;
  href?: string;
  className?: string;
  style?: CSSProperties;
}

export default function ProfileCard({
  name = "Mara Chen", role = "Product designer", bio = "Working on wayfinding and accessibility.",
  avatar, href, className, style,
}: ProfileCardProps) {
  const [failedAvatar, setFailedAvatar] = useState<string>();
  const initials = name.trim().split(/\s+/u).slice(0, 2).map((word) => Array.from(word)[0] ?? "").join("");
  return (
    <article className={className} style={{
      padding: 18, minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere",
      border: "1px solid color-mix(in srgb, currentColor 24%, transparent)",
      borderRadius: 16, ...style,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span aria-hidden="true" style={{
          display: "grid", placeItems: "center", width: 48, height: 48, flex: "0 0 48px",
          borderRadius: "50%", overflow: "hidden", fontWeight: 750,
          background: "color-mix(in srgb, currentColor 13%, transparent)",
        }}>
          {avatar && avatar !== failedAvatar
            ? <img alt="" src={avatar} onError={() => setFailedAvatar(avatar)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : initials.toLocaleUpperCase()}
        </span>
        <div style={{ minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: "1.06em" }}>{href ? <a href={href} style={{ color: "inherit" }}>{name}</a> : name}</h3>
          {role && <p style={{ margin: 0, fontSize: ".83em" }}>{role}</p>}
        </div>
      </div>
      {bio && <p style={{ margin: "12px 0 0" }}>{bio}</p>}
    </article>
  );
}
