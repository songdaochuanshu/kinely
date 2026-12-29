import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "zh";
export type Theme = "dark" | "light";

const strings = {
  en: {
    navHome: "Home", navLibrary: "Library", navMcp: "MCP", navPricing: "Pricing", navLicense: "License",
    heroKicker: "Animated React components — hand-tuned, not generated",
    heroTitleA: "Motion you can feel.", heroTitleB: "Code you own.",
    heroSub: "A small, opinionated set of animated components. Every one is checked on a phone, in dark and light, with reduced motion, and offscreen. Copy the source, copy an AI prompt, or install with shadcn.",
    heroCta: "Browse the library", heroCta2: "How MCP will work",
    wallTitle: "The wall — everything below is live", wallSub: "Real components running in this page. Hover them, scroll, resize. Nothing here is a screenshot.",
    libraryTitle: "Library", librarySub: "Search by name, tag, or what it does. Six shelves, no filler.",
    searchPlaceholder: "Search components…", all: "All", noResults: "Nothing matches. Try a shorter word.",
    copySource: "Copy TSX source", copyPrompt: "Copy AI prompt", copyInstall: "Copy install command",
    copied: "Copied", preview: "Live preview", props: "Props", quality: "Quality gates",
    backToLibrary: "← Library", replay: "Replay",
    qMobile: "390px mobile", qTheme: "Dark + light", qMotion: "Reduced motion", qOffscreen: "Pauses offscreen", qKeyboard: "Keyboard focus",
    footerNote: "Kinely validation build. Components are MIT + Commons Clause — free to use commercially, not to resell as a component library.",
  },
  zh: {
    navHome: "首页", navLibrary: "组件库", navMcp: "MCP", navPricing: "定价", navLicense: "许可",
    heroKicker: "动画 React 组件 — 手工调校，不是批量生成",
    heroTitleA: "摸得到的动效。", heroTitleB: "归你所有的代码。",
    heroSub: "一小套有取舍的动画组件。每一件都在手机上、深浅色、减弱动效、离屏暂停下验过。复制源码、复制给 AI 的提示词，或用 shadcn 一行安装。",
    heroCta: "逛组件库", heroCta2: "MCP 将如何工作",
    wallTitle: "活墙 — 下面全是真的", wallSub: "真实组件就在这一页里跑。悬停、滚动、缩放都行，没有一张是截图。",
    libraryTitle: "组件库", librarySub: "按名字、标签或用途搜索。六个货架，没有凑数。",
    searchPlaceholder: "搜索组件…", all: "全部", noResults: "没找到，换个短一点的词试试。",
    copySource: "复制 TSX 源码", copyPrompt: "复制 AI 提示词", copyInstall: "复制安装命令",
    copied: "已复制", preview: "实时预览", props: "参数", quality: "质量门",
    backToLibrary: "← 组件库", replay: "重播",
    qMobile: "390px 手机", qTheme: "深 + 浅色", qMotion: "减弱动效", qOffscreen: "离屏暂停", qKeyboard: "键盘焦点",
    footerNote: "Kinely 验证版。组件为 MIT + Commons Clause — 可免费商用，不可作为组件库转卖。",
  },
} as const;

export type StringKey = keyof (typeof strings)["en"];

interface ShellState {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: Theme;
  toggleTheme: () => void;
  t: (k: StringKey) => string;
}

const Ctx = createContext<ShellState | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() =>
    (localStorage.getItem("kinely-lang") as Lang) || "en",
  );
  const [theme, setTheme] = useState<Theme>(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("theme");
    if (fromUrl === "light" || fromUrl === "dark") return fromUrl;
    return (localStorage.getItem("kinely-theme") as Theme) || "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    localStorage.setItem("kinely-lang", lang);
    localStorage.setItem("kinely-theme", theme);
  }, [lang, theme]);

  const value: ShellState = {
    lang,
    setLang,
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    t: (k) => strings[lang][k],
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShell() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShell outside ShellProvider");
  return ctx;
}
