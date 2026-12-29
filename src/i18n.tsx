import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "zh";
export type Theme = "dark" | "light";

const strings = {
  en: {
    skipContent: "Skip to content",
    previewLoading: "Loading preview…",
    previewFailed: "Preview unavailable. Reload the page to try again.",
    sourceLoading: "Loading source…",
    sourceFailed: "Could not load the source.",
    retry: "Retry source loading",
    copyFailed: "Copy failed. Try again.",
    componentMissing: "Component not found",
    navHome: "Home", navLibrary: "Library", navMcp: "MCP", navPricing: "Pricing", navLicense: "License",
    heroKicker: "Animated React components",
    heroTitleA: "Motion you can feel.", heroTitleB: "Code you own.",
    heroSub: "Browse live demos, adjust their props, and take the TSX source or install with shadcn.",
    heroCta: "Browse the library", heroCta2: "Use with AI tools",
    wallTitle: "Component demos", wallSub: "Try the demos, then open any component to adjust its props.",
    libraryTitle: "Library", librarySub: "Search by name, tag, or purpose.",
    searchPlaceholder: "Search components…", all: "All", noResults: "Nothing matches. Try a shorter word.",
    copySource: "Copy TSX source", copyPrompt: "Copy AI prompt", copyInstall: "Copy install command",
    copied: "Copied", preview: "Live preview", props: "Props", quality: "Quality gates",
    backToLibrary: "← Library", replay: "Replay",
    qMobile: "390px mobile", qTheme: "Dark + light", qMotion: "Reduced motion", qOffscreen: "Pauses offscreen", qKeyboard: "Keyboard focus",
    footerNote: "All components are free for commercial use under MIT + Commons Clause — not for resale as a component library.",
    adminKicker: "Admin · not linked anywhere", adminTitle: "Who's visiting Kinely?",
    adminToken: "Admin token", adminViewStats: "View stats",
    adminTokenNote: "Stored in sessionStorage only — gone when the tab closes. Never sent anywhere except this site's own API.",
    adminDemoToggle: "Preview with demo data", adminLogout: "Log out",
    adminDemoStrong: "Demo data.",
    adminDemoBody: "These numbers are made up so you can see the dashboard (including a full 12 months) before the backend is deployed. Nothing here is real traffic.",
    adminLoading: "Loading stats…",
    adminWrongStrong: "Wrong token.",
    adminWrongBody: "The backend rejected it. Check the ADMIN_TOKEN secret and try again.",
    adminOfflineStrong: "Backend not connected.",
    adminOfflineBodyA: "No analytics Worker answered at",
    adminOfflineBodyB: "— expected in local preview. Deploy the Worker (see README) or tick “Preview with demo data” above.",
    adminRangeToday: "Today", adminRange7d: "7 days", adminRange30d: "30 days", adminRange12m: "12 months", adminRangeAll: "All time",
    adminRangeLabel: "Range",
    adminVisits: "Visits", adminUnique: "Unique visitors", adminNew: "New visitors",
    adminCopies: "Copies (source + prompt)", adminInstalls: "shadcn installs", adminWaitlistJoins: "Waitlist joins",
    adminPerDay: "Visits per day", adminPerMonth: "Visits per month",
    adminNoData: "No data in this range yet.", adminPeak: "peak",
    adminLegendVisits: "visits", adminLegendNew: "of which new visitors",
    adminTipVisits: "visits", adminTipUnique: "unique", adminTipNew: "new", adminTipCopies: "copies", adminTipInstalls: "installs",
    adminYearly: "Year by year", adminYear: "Year", adminUniqueShort: "Unique", adminNewShort: "New",
    adminCopiesShort: "Copies", adminInstallsShort: "Installs",
    adminTopComponents: "Top components", adminComponent: "Component", adminViews: "Views",
    adminNoComponent: "No component activity yet.",
    adminTopReferrers: "Top referrers", adminReferrer: "Referrer", adminNoReferrers: "No referrers yet.",
    adminTopCountries: "Top countries", adminCountry: "Country", adminNoCountries: "No country data yet.",
    adminWaitlist: "Waitlist", adminTotal: "total", adminEmail: "Email", adminJoined: "Joined",
    adminNobody: "Nobody yet.",
    adminRecentVisits: "Recent visits", adminVisitTime: "Time", adminVisitLocation: "Location", adminVisitPage: "Page",
    adminVisitNew: "New visitor", adminVisitReturning: "Returning visitor", adminNoRecentVisits: "No page views yet.",
    adminGenerated: "Generated",
    adminFooterNote: "top lists cover the selected range · visitor identity is a salted hash, raw IPs are never stored.",
  },
  zh: {
    skipContent: "跳到正文",
    previewLoading: "正在加载预览…",
    previewFailed: "预览暂不可用，请刷新页面重试。",
    sourceLoading: "正在加载源码…",
    sourceFailed: "无法加载源码。",
    retry: "重新加载源码",
    copyFailed: "复制失败，请重试。",
    componentMissing: "未找到组件",
    navHome: "首页", navLibrary: "组件库", navMcp: "MCP", navPricing: "定价", navLicense: "许可",
    heroKicker: "React 动效组件",
    heroTitleA: "摸得到的动效。", heroTitleB: "归你所有的代码。",
    heroSub: "浏览实时示例，调整参数，再复制 TSX 源码或用 shadcn 安装。",
    heroCta: "逛组件库", heroCta2: "配合 AI 工具使用",
    wallTitle: "组件示例", wallSub: "试用示例，打开任意组件即可调整参数。",
    libraryTitle: "组件库", librarySub: "按名称、标签或用途搜索。",
    searchPlaceholder: "搜索组件…", all: "全部", noResults: "没找到，换个短一点的词试试。",
    copySource: "复制 TSX 源码", copyPrompt: "复制 AI 提示词", copyInstall: "复制安装命令",
    copied: "已复制", preview: "实时预览", props: "参数", quality: "质量门",
    backToLibrary: "← 组件库", replay: "重播",
    qMobile: "390px 手机", qTheme: "深 + 浅色", qMotion: "减弱动效", qOffscreen: "离屏暂停", qKeyboard: "键盘焦点",
    footerNote: "全部组件均可依据 MIT + Commons Clause 免费商用；不可作为组件库转卖。",
    adminKicker: "后台 · 没有任何入口链接", adminTitle: "谁在访问 Kinely？",
    adminToken: "后台口令", adminViewStats: "查看统计",
    adminTokenNote: "只存在 sessionStorage 里，关掉标签页就没了。除了本站自己的接口，不会发到任何地方。",
    adminDemoToggle: "用演示数据预览", adminLogout: "退出",
    adminDemoStrong: "演示数据。",
    adminDemoBody: "这些数字是编的，方便你在后台部署前先看清面板长什么样（包括完整的 12 个月）。这里没有任何真实流量。",
    adminLoading: "正在加载统计…",
    adminWrongStrong: "口令不对。",
    adminWrongBody: "后台拒绝了这个口令。检查一下 ADMIN_TOKEN 再试。",
    adminOfflineStrong: "后台未连接。",
    adminOfflineBodyA: "没有统计 Worker 在",
    adminOfflineBodyB: "应答——本地预览时这是正常的。部署 Worker（见 README），或勾选上面的「用演示数据预览」。",
    adminRangeToday: "今天", adminRange7d: "7 天", adminRange30d: "30 天", adminRange12m: "12 个月", adminRangeAll: "全部时间",
    adminRangeLabel: "时间范围",
    adminVisits: "访问量", adminUnique: "独立访客", adminNew: "新访客",
    adminCopies: "复制次数（源码 + 提示词）", adminInstalls: "shadcn 安装", adminWaitlistJoins: "候补加入",
    adminPerDay: "每日访问量", adminPerMonth: "每月访问量",
    adminNoData: "这个时间范围还没有数据。", adminPeak: "峰值",
    adminLegendVisits: "访问量", adminLegendNew: "其中新访客",
    adminTipVisits: "次访问", adminTipUnique: "独立", adminTipNew: "新访客", adminTipCopies: "次复制", adminTipInstalls: "次安装",
    adminYearly: "逐年统计", adminYear: "年份", adminUniqueShort: "独立", adminNewShort: "新访客",
    adminCopiesShort: "复制", adminInstallsShort: "安装",
    adminTopComponents: "热门组件", adminComponent: "组件", adminViews: "浏览",
    adminNoComponent: "还没有组件活动。",
    adminTopReferrers: "热门来源", adminReferrer: "来源", adminNoReferrers: "还没有来源数据。",
    adminTopCountries: "热门国家", adminCountry: "国家", adminNoCountries: "还没有国家数据。",
    adminWaitlist: "候补名单", adminTotal: "共", adminEmail: "邮箱", adminJoined: "加入时间",
    adminNobody: "还没有人加入。",
    adminRecentVisits: "最近访问", adminVisitTime: "时间", adminVisitLocation: "地点", adminVisitPage: "页面",
    adminVisitNew: "新访客", adminVisitReturning: "回访", adminNoRecentVisits: "还没有页面访问记录。",
    adminGenerated: "生成于",
    adminFooterNote: "热门榜单按所选时间范围统计 · 访客身份是加盐哈希，完整 IP 永不存储。",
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
  const [lang, setLang] = useState<Lang>(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "zh" || fromUrl === "en") return fromUrl;
    return (localStorage.getItem("kinely-lang") as Lang) || "en";
  });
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
