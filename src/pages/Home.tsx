import { useState } from "react";
import { catalog, bySlug } from "../data/catalog";
import { useShell } from "../i18n";
import { ComponentCard } from "../components/ComponentCard";
import { Demo, defaultValues } from "../components/Demo";
import "../styles/lab.css";

const studies = ["contour-pulse", "vortex-spiral", "ribbon-flow"].map(slug => bySlug(slug)!);

function Instrument() {
  const zh = useShell().lang === "zh";
  const [index, select] = useState(0);
  const [hue, tune] = useState(174);
  const entry = studies[index];
  return (
    <section className="instrument" aria-label={zh ? "动效实验台" : "Motion lab"}>
      {/* Original pointer lighting inspired by David Haz's SpotlightCard
          https://github.com/DavidHDev/react-bits — no source imported. */}
      <div className="scope" onPointerMove={event => {
        if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const node = event.currentTarget;
        const rect = node.getBoundingClientRect();
        node.style.setProperty("--x", (event.clientX - rect.left) + "px");
        node.style.setProperty("--y", (event.clientY - rect.top) + "px");
      }}>
        <Demo key={entry.meta.slug} entry={entry} stage="card"
          values={{ ...defaultValues(entry), hue, contours: 22, arms: 16 }} />
        <span aria-hidden="true">FIG. 0{index + 1} / 0{studies.length}</span>
      </div>
      <div className="desk">
        <a aria-live="polite" href={`#/c/${entry.meta.slug}`}>{entry.meta.name} →</a>
        <button aria-label={zh ? "上一个" : "Previous demo"} onClick={() => select((index + studies.length - 1) % studies.length)}>←</button>
        <button aria-label={zh ? "下一个" : "Next demo"} onClick={() => select((index + 1) % studies.length)}>→</button>
        <label>{zh ? "色相" : "HUE"}
          <input type="range" min="0" max="360" value={hue} onChange={e => tune(e.target.valueAsNumber)} />
          {hue}°
        </label>
      </div>
    </section>
  );
}

export function Home() {
  const { t, lang } = useShell();
  return (
    <main>
      <div className="lab">
        <div>
          <p className="kicker"><span className="kicker__bar" />React / {lang === "zh" ? "动效实验室" : "Motion lab"}</p>
          <h1>kinely<span>.</span></h1>
          <p className="edition">{lang === "zh" ? `${catalog.length} 个 React 动效组件，全部免费，源码公开。` : `${catalog.length} free React components with full source.`}</p>
          <a className="terms" href="#/license">MIT + Commons Clause →</a>
          <div className="actions">
            <a href="#/library">{t("heroCta")} →</a>
            <a href="#/mcp">{t("heroCta2")}</a>
          </div>
        </div>
        <Instrument />
      </div>
      <section className="wall" aria-labelledby="wall-title">
        <div className="section-head">
          <h2 id="wall-title">{t("wallTitle")}</h2>
          <p>{t("wallSub")}</p>
        </div>
        <div className="wall-grid">
          {catalog.map((entry, i) => (
            <ComponentCard key={entry.meta.slug} entry={entry} index={i} />
          ))}
        </div>
      </section>
    </main>
  );
}
