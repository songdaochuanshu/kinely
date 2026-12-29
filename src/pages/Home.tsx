import { catalog, bySlug } from "../data/catalog";
import { useShell } from "../i18n";
import { ComponentCard } from "../components/ComponentCard";
import { Demo, defaultValues } from "../components/Demo";

const TICKER = [
  "390px checked", "dark + light", "reduced motion", "pauses offscreen",
  "keyboard focus", "copy the TSX", "copy an AI prompt", "shadcn install",
  "no runtime package", "hand-tuned, not generated",
];

export function Home() {
  const { t, lang } = useShell();
  const aurora = bySlug("aurora-field");
  const headline = bySlug("blur-reveal-text");
  const magnet = bySlug("magnetic-button");

  return (
    <main>
      <section className="hero">
        {aurora && (
          <div className="hero__aurora" aria-hidden="true">
            <Demo entry={aurora} values={{ ...defaultValues(aurora), intensity: 0.65 }} stage="hero" />
          </div>
        )}
        <div className="hero__inner">
          <p className="kicker">
            <span className="kicker__bar" aria-hidden="true" />
            {t("heroKicker")}
          </p>
          <h1 className="hero__title">
            {headline ? (
              <Demo
                entry={headline}
                values={{ text: `${t("heroTitleA")} ${t("heroTitleB")}`, stagger: 90, blur: 14 }}
                stage="hero"
              />
            ) : (
              `${t("heroTitleA")} ${t("heroTitleB")}`
            )}
          </h1>
          <p className="hero__sub">{t("heroSub")}</p>
          <div className="hero__ctas">
            {magnet && (
              <Demo entry={magnet} values={{ label: t("heroCta"), strength: 0.35, radius: 90 }} stage="hero" />
            )}
            <a className="ghost-link" href="#/mcp">{t("heroCta2")} →</a>
          </div>
          <p className="hero__count">
            {catalog.length} {lang === "zh" ? "个组件 · 6 大类 · 全部可复制" : "components · 6 shelves · copy-ready"}
          </p>
        </div>
        <div className="hero__word" aria-hidden="true">KINELY</div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={i}>{item}<i>◆</i></span>
          ))}
        </div>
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
