import { useEffect, useRef, useState } from "react";
import { ShellProvider } from "./i18n";
import { Header, Footer, type Route } from "./components/Header";
import { Home } from "./pages/Home";
import { Library } from "./pages/Library";
import { Detail } from "./pages/Detail";
import { Mcp, Pricing, License } from "./pages/Static";
import { Admin } from "./pages/Admin";
import { track } from "./lib/analytics";

function parseRoute(hash: string): Route {
  const path = (hash.replace(/^#/, "") || "/").split("?")[0];
  if (path === "/" || path === "") return { page: "home" };
  if (path === "/library") return { page: "library" };
  if (path === "/mcp") return { page: "mcp" };
  if (path === "/pricing") return { page: "pricing" };
  if (path === "/license") return { page: "license" };
  if (path === "/admin") return { page: "admin" };
  const detail = path.match(/^\/c\/([a-z0-9-]+)$/);
  if (detail) return { page: "detail", slug: detail[1] };
  return { page: "home" };
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  const focusOnNavigation = useRef(false);

  useEffect(() => {
    const onHash = () => {
      focusOnNavigation.current = true;
      setRoute(parseRoute(window.location.hash));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (focusOnNavigation.current) {
      focusOnNavigation.current = false;
      const main = document.querySelector("main");
      const target = main?.querySelector("h1") ?? main;
      target?.setAttribute("tabindex", "-1");
      target?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    if (route.page === "admin") return; // never count the owner checking stats
    track("page_view", {
      path: route.page === "detail" ? `/c/${route.slug}` : route.page === "home" ? "/" : `/${route.page}`,
    });
  }, [route]);

  return (
    <ShellProvider>
      <Header route={route} />
      {route.page === "home" && <Home />}
      {route.page === "library" && <Library />}
      {route.page === "detail" && <Detail key={route.slug} slug={route.slug} />}
      {route.page === "mcp" && <Mcp />}
      {route.page === "pricing" && <Pricing />}
      {route.page === "license" && <License />}
      {route.page === "admin" && <Admin />}
      <Footer />
    </ShellProvider>
  );
}
