import { useShell } from "../i18n";

export type Route =
  | { page: "home" }
  | { page: "library" }
  | { page: "detail"; slug: string }
  | { page: "mcp" }
  | { page: "pricing" }
  | { page: "license" }
  | { page: "admin" };

const NAV: { page: Route["page"]; hash: string; key: "navHome" | "navLibrary" | "navMcp" | "navPricing" | "navLicense" }[] = [
  { page: "home", hash: "#/", key: "navHome" },
  { page: "library", hash: "#/library", key: "navLibrary" },
  { page: "mcp", hash: "#/mcp", key: "navMcp" },
  { page: "pricing", hash: "#/pricing", key: "navPricing" },
  { page: "license", hash: "#/license", key: "navLicense" },
];

export function Header({ route }: { route: Route }) {
  const { lang, setLang, theme, toggleTheme, t } = useShell();
  return (
    <header className="site-header">
      <button
        type="button"
        className="skip-link"
        onClick={() => {
          const main = document.querySelector("main");
          main?.setAttribute("tabindex", "-1");
          main?.focus();
        }}
      >
        {t("skipContent")}
      </button>
      <a className="logo" href="#/" aria-label="Kinely home">
        <span className="logo__mark" aria-hidden="true">
          <i /><i /><i />
        </span>
        kinely<span className="logo__dot">.</span>
      </a>
      <nav className="site-nav" aria-label="Main">
        {NAV.map((item) => (
          <a
            key={item.page}
            href={item.hash}
            aria-current={
              route.page === item.page || (item.page === "library" && route.page === "detail")
                ? "page"
                : undefined
            }
          >
            {t(item.key)}
          </a>
        ))}
      </nav>
      <div className="site-header__tools">
        <button
          type="button"
          className="tool-btn"
          onClick={() => setLang(lang === "en" ? "zh" : "en")}
          aria-label={lang === "en" ? "切换到中文" : "Switch to English"}
        >
          {lang === "en" ? "中文" : "EN"}
        </button>
        <button
          type="button"
          className="tool-btn"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useShell();
  return (
    <footer className="site-footer">
      <span className="site-footer__brand">kinely.</span>
      <p>{t("footerNote")}</p>
      <nav aria-label="Footer">
        <a href="#/library">{t("navLibrary")}</a>
        <a href="#/mcp">{t("navMcp")}</a>
        <a href="#/pricing">{t("navPricing")}</a>
        <a href="#/license">{t("navLicense")}</a>
        <a href="llms.txt">llms.txt</a>
        <a href="catalog.json">catalog.json</a>
      </nav>
    </footer>
  );
}
