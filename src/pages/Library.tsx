import { useMemo, useState } from "react";
import { catalog } from "../data/catalog";
import { CATEGORIES, type CategoryId } from "../types";
import { useShell } from "../i18n";
import { ComponentCard } from "../components/ComponentCard";

export function Library() {
  const { t, lang } = useShell();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryId | "all">("all");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((entry) => {
      if (cat !== "all" && entry.meta.category !== cat) return false;
      if (!q) return true;
      const hay = [
        entry.meta.name, entry.meta.slug, entry.meta.category,
        ...entry.meta.tags, entry.meta.description.en, entry.meta.description.zh,
      ].join(" ").toLowerCase();
      return q.split(/\s+/).every((word) => hay.includes(word));
    });
  }, [query, cat]);

  return (
    <main className="page">
      <div className="section-head">
        <h1>{t("libraryTitle")}</h1>
        <p>{t("librarySub")}</p>
      </div>

      <div className="library-tools">
        <label className="search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
          />
        </label>
        <div className="filter-row" role="group" aria-label={lang === "zh" ? "分类" : "Category"}>
          <button
            type="button"
            className={cat === "all" ? "chip is-on" : "chip"}
            aria-pressed={cat === "all"}
            onClick={() => setCat("all")}
          >
            {t("all")} · {catalog.length}
          </button>
          {CATEGORIES.map((c) => {
            const n = catalog.filter((e) => e.meta.category === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                className={cat === c.id ? "chip is-on" : "chip"}
                aria-pressed={cat === c.id}
                onClick={() => setCat(cat === c.id ? "all" : c.id)}
              >
                {lang === "zh" ? c.zh : c.en} · {n}
              </button>
            );
          })}
        </div>
      </div>

      <p role="status" className="sr-only">
        {results.length > 0 && (lang === "zh" ? `${results.length} 个组件` : `${results.length} components`)}
      </p>
      {results.length === 0 ? (
        <p className="empty" role="status">{t("noResults")}</p>
      ) : (
        <div className="wall-grid">
          {results.map((entry) => (
            <ComponentCard key={entry.meta.slug} entry={entry} index={catalog.indexOf(entry)} />
          ))}
        </div>
      )}
    </main>
  );
}
