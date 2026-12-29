import { useEffect, useMemo, useState } from "react";
import { track } from "../lib/analytics";
import { bySlug } from "../data/catalog";
import { CATEGORIES } from "../types";
import { SITE, installCommand } from "../config";
import { useShell, type StringKey } from "../i18n";
import { Demo, defaultValues } from "../components/Demo";
import { PropControls } from "../components/PropControls";
import { CopyButton } from "../components/CopyButton";

const QUALITY: { key: "mobile" | "darkLight" | "reducedMotion" | "offscreenPause" | "keyboard"; label: StringKey }[] = [
  { key: "mobile", label: "qMobile" },
  { key: "darkLight", label: "qTheme" },
  { key: "reducedMotion", label: "qMotion" },
  { key: "offscreenPause", label: "qOffscreen" },
  { key: "keyboard", label: "qKeyboard" },
];

export function Detail({ slug }: { slug: string }) {
  const { t, lang } = useShell();
  const entry = bySlug(slug);
  const [values, setValues] = useState(() => (entry ? defaultValues(entry) : {}));
  const [replayKey, setReplayKey] = useState(0);
  const [source, setSource] = useState<string | null>(null);
  const [sourceFailed, setSourceFailed] = useState(false);
  const [sourceAttempt, setSourceAttempt] = useState(0);

  useEffect(() => {
    if (!entry) return;
    track("component_view", { slug: entry.meta.slug });
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    let cancelled = false;
    void entry.loadSource().then(
      (code) => {
        if (!cancelled) {
          setSource(code);
          setSourceFailed(false);
        }
      },
      () => {
        if (!cancelled) setSourceFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [entry, sourceAttempt]);

  const aiPrompt = useMemo(() => {
    if (!entry) return "";
    const { meta } = entry;
    const propLines = meta.props
      .map((p) => `- ${p.name} (${p.type}, default ${JSON.stringify(values[p.name] ?? p.default)}): ${p.description}`)
      .join("\n");
    return [
      `Add the Kinely "${meta.name}" component to my React + TypeScript project.`,
      ``,
      `What it does: ${meta.description.en}`,
      ``,
      `Install it with: ${installCommand(meta.slug)}`,
      `Or copy the source from ${SITE.baseUrl}/r/${meta.slug}.json into components/kinely/${meta.slug}.tsx.`,
      ``,
      `Props I want:`,
      propLines || "- defaults are fine",
      ``,
      `Rules: keep it self-contained (React only, no extra animation library),`,
      `respect prefers-reduced-motion, keep keyboard focus visible,`,
      `make sure it works at 390px wide and in dark and light mode,`,
      `and do not change the component's behaviour beyond the props above.`,
    ].join("\n");
  }, [entry, values]);

  if (!entry) {
    return (
      <main className="page">
        <h1>{t("componentMissing")}</h1>
        <p className="empty"><a href="#/library">{t("backToLibrary")}</a></p>
      </main>
    );
  }

  const { meta, loadSource } = entry;
  const cat = CATEGORIES.find((c) => c.id === meta.category);

  return (
    <main className="page detail">
      <a className="back-link" href="#/library">{t("backToLibrary")}</a>
      <div className="detail__head">
        <div>
          <p className="kicker">
            <span className="kicker__bar" aria-hidden="true" />
            {lang === "zh" ? cat?.zh : cat?.en} · {meta.license}
          </p>
          <h1>{meta.name}</h1>
          <p className="detail__desc">{lang === "zh" ? meta.description.zh : meta.description.en}</p>
          <p className="wall-card__tags">
            {meta.tags.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </p>
        </div>
        <ul className="quality" aria-label={t("quality")}>
          {QUALITY.map(({ key, label }) => (
            <li key={key} className={meta.quality[key] ? "is-pass" : "is-fail"}>
              <span aria-hidden="true">{meta.quality[key] ? "✓" : "—"}</span> {t(label)}
            </li>
          ))}
        </ul>
      </div>

      <section className="detail__preview" aria-label={t("preview")}>
        <div className="detail__preview-bar">
          <span>{t("preview")}</span>
          <button type="button" className="tool-btn" onClick={() => setReplayKey((k) => k + 1)}>
            ↻ {t("replay")}
          </button>
        </div>
        <div key={replayKey} className="detail__stage">
          <Demo entry={entry} values={values} stage="detail" />
        </div>
        <PropControls props={meta.props} values={values} onChange={setValues} />
      </section>

      <section className="detail__actions" aria-label="Get this component">
        <CopyButton
          text={source ?? ""}
          loadText={async () => {
            const code = await loadSource();
            setSource(code);
            setSourceFailed(false);
            return code;
          }}
          label={t("copySource")}
          primary
          onCopied={() => track("copy_source", { slug: meta.slug })}
        />
        <CopyButton text={aiPrompt} label={t("copyPrompt")} onCopied={() => track("copy_prompt", { slug: meta.slug })} />
        <CopyButton text={installCommand(meta.slug)} label={t("copyInstall")} onCopied={() => track("copy_install", { slug: meta.slug })} />
      </section>
      <p className="install-line"><code>{installCommand(meta.slug)}</code></p>

      <section aria-labelledby="props-title">
        <h2 id="props-title">{t("props")}</h2>
        <div className="table-wrap">
          <table className="props-table">
            <thead>
              <tr><th>{lang === "zh" ? "参数" : "Prop"}</th><th>{lang === "zh" ? "类型" : "Type"}</th><th>{lang === "zh" ? "默认值" : "Default"}</th><th>{lang === "zh" ? "说明" : "Description"}</th></tr>
            </thead>
            <tbody>
              {meta.props.map((p) => (
                <tr key={p.name}>
                  <td><code>{p.name}</code></td>
                  <td><code>{p.type}</code></td>
                  <td><code>{JSON.stringify(p.default)}</code></td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="source-title">
        <h2 id="source-title">{lang === "zh" ? "源码" : "Source"}</h2>
        {source ? (
          <pre className="code-block" tabIndex={0}><code>{source}</code></pre>
        ) : (
          <>
            <p role="status">{sourceFailed ? t("sourceFailed") : t("sourceLoading")}</p>
            <button
              type="button"
              className="tool-btn"
              disabled={!sourceFailed}
              onClick={() => {
                setSourceFailed(false);
                setSourceAttempt((attempt) => attempt + 1);
              }}
            >
              {t("retry")}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
