import { useState } from "react";
import { SITE, installCommand } from "../config";
import { catalog } from "../data/catalog";
import { useShell } from "../i18n";
import { CopyButton } from "../components/CopyButton";
import { submitWaitlist, track } from "../lib/analytics";

export function Mcp() {
  const { lang } = useShell();
  const zh = lang === "zh";
  return (
    <main className="page prose">
      <p className="kicker"><span className="kicker__bar" aria-hidden="true" />MCP</p>
      <h1>{zh ? "给 AI 编程工具的入口" : "Built for AI coding tools"}</h1>
      <p className="lede">
        {zh
          ? "Kinely 的组件从第一天就是为 Codex、Claude Code、Cursor 这类工具准备的：每个组件都有机器可读的目录、源码和参数说明。"
          : "Kinely components are made to be found and installed by Codex, Claude Code, Cursor and friends: every component ships a machine-readable catalog entry, full source, and typed props."}
      </p>

      <div className="notice">
        <strong>{zh ? "MCP 服务即将推出。" : "MCP is coming soon."}</strong>{" "}
        {zh
          ? "现在就可以复制 AI 提示词、读取 llms.txt 和 catalog.json，或用 shadcn 安装组件。"
          : "Use Kinely today: copy AI prompts, read llms.txt and catalog.json, or install components with shadcn."}
      </div>

      <h2>{zh ? "现在就能用" : "Ready to use today"}</h2>
      <ul className="tool-list">
        <li>
          <code>llms.txt</code> — {zh ? "AI 可读的组件索引：" : "AI-readable component index:"}{" "}
          <a href="llms.txt">{SITE.baseUrl}/llms.txt</a>
        </li>
        <li>
          <code>catalog.json</code> — {zh ? "完整目录（分类、标签、参数、质量标记）：" : "full catalog with categories, tags, props, quality flags:"}{" "}
          <a href="catalog.json">{SITE.baseUrl}/catalog.json</a>
        </li>
        <li>
          {zh ? "shadcn 安装（每个组件一条命令），例如：" : "shadcn install, one command per component, e.g."}
          <span className="install-line"><code>{installCommand(catalog[0]?.meta.slug ?? "aurora-field")}</code></span>
        </li>
        <li>{zh ? "每个组件详情页都可以复制 AI 提示词，再粘贴到你的编程助手。" : "Copy the AI prompt on any component page and paste it into your coding assistant."}</li>
      </ul>

      <h2>{zh ? "即将推出的只读 MCP 工具" : "Read-only MCP tools coming soon"}</h2>
      <ul className="tool-list">
        <li><code>search</code> — {zh ? "按用途、分类、标签搜索组件" : "find components by purpose, category, or tag"}</li>
        <li><code>get_docs</code> — {zh ? "查看组件参数、许可和质量标记" : "view component props, license, and quality flags"}</li>
        <li><code>get_source</code> — {zh ? "获取完整 TSX 源码" : "get the full TSX source"}</li>
      </ul>
    </main>
  );
}

export function Pricing() {
  const { lang } = useShell();
  const zh = lang === "zh";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "duplicate" | "invalid" | "offline">("idle");
  const mailto = `mailto:${SITE.waitlistEmail}?subject=${encodeURIComponent("Kinely Pro waitlist")}&body=${encodeURIComponent("Add me to the Kinely Pro waitlist.")}`;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    const result = await submitWaitlist(value);
    setStatus(result);
    if (result === "ok" || result === "duplicate") track("waitlist_submit");
  };
  return (
    <main className="page prose">
      <p className="kicker"><span className="kicker__bar" aria-hidden="true" />{zh ? "定价" : "Pricing"}</p>
      <h1>{zh ? `${catalog.length} 个组件免费开放` : `All ${catalog.length} components, free to use. Pro is coming soon.`}</h1>
      <p className="lede">
        {zh
          ? `免费版包含全部 ${catalog.length} 个组件，可用于商业项目。许可为 MIT + Commons Clause；组件本身不可打包转卖。`
          : `The free plan includes all ${catalog.length} components for commercial use under MIT + Commons Clause. You may not resell the components themselves as a bundle.`}
      </p>

      <div className="price-grid">
        <article className="price-card is-live">
          <h2>{zh ? "免费版" : "Free"}</h2>
          <p className="price-card__amount">$0</p>
          <ul>
            <li>{zh ? `全部 ${catalog.length} 个组件，完整开放` : `All ${catalog.length} components, fully available`}</li>
            <li>{zh ? "复制源码 / AI 提示词 / shadcn 安装" : "Copy source, AI prompt, or shadcn install"}</li>
            <li>{zh ? "可商用（MIT + Commons Clause）" : "Commercial use (MIT + Commons Clause)"}</li>
          </ul>
          <a className="copy-btn copy-btn--primary" href="#/library">{zh ? "去组件库" : "Browse the library"}</a>
        </article>
        <article className="price-card">
          <h2>Pro</h2>
          <p className="price-card__amount">{zh ? "敬请期待" : "Coming soon"}</p>
          <p className="price-card__note">
            {zh ? "留下邮箱，获取 Pro 上线消息并加入候补名单：" : "Leave your email for Pro launch updates and join the waitlist:"}
          </p>
          <form className="waitlist" onSubmit={onSubmit}>
            <label htmlFor="waitlist-email">{zh ? "邮箱" : "Email"}</label>
            <div className="waitlist-row">
              <input
                id="waitlist-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
                disabled={status === "sending" || status === "ok"}
                autoComplete="email"
              />
              <button type="submit" className="copy-btn copy-btn--primary" disabled={status === "sending" || status === "ok"}>
                {status === "sending" ? (zh ? "提交中…" : "Joining…") : zh ? "加入候补" : "Join waitlist"}
              </button>
            </div>
            <p className="waitlist-status" role="status" aria-live="polite">
              {status === "ok" && (zh ? "✓ 已加入候补。Pro 有更新时我们会通知你。" : "✓ You're on the list. We'll email you when Pro updates are available.")}
              {status === "duplicate" && (zh ? "这个邮箱已经在候补名单里了。" : "That email is already on the waitlist.")}
              {status === "invalid" && (zh ? "邮箱格式看起来不对，再检查一下。" : "That email doesn't look right — check it and retry.")}
              {status === "offline" && (zh ? "候补表单暂时不可用，也可以通过邮件加入：" : "The waitlist form is temporarily unavailable. You can join by email instead:")}
            </p>
          </form>
          {status === "offline" && (
            <div className="waitlist-actions">
              <a className="copy-btn" href={mailto}>{zh ? "用邮件加入候补" : "Join by email"}</a>
              <CopyButton text={SITE.waitlistEmail} label={zh ? "复制邮箱" : "Copy the email"} />
            </div>
          )}
        </article>
      </div>
    </main>
  );
}

export function License() {
  const { lang } = useShell();
  const zh = lang === "zh";
  return (
    <main className="page prose">
      <p className="kicker"><span className="kicker__bar" aria-hidden="true" />{zh ? "许可" : "License"}</p>
      <h1>{zh ? "MIT + Commons Clause" : "MIT + Commons Clause"}</h1>
      <p className="lede">
        {zh
          ? "一句话：拿去用在你的产品里，免费、商用都行；但不要把组件本身打包转卖。"
          : "In one line: use these in your products, free, including commercially — just don't resell the components themselves."}
      </p>
      <div className="license-grid">
        <section>
          <h2>{zh ? "你可以" : "You can"}</h2>
          <ul>
            <li>{zh ? "在商业和个人项目里使用、修改组件" : "Use and modify components in commercial and personal projects"}</li>
            <li>{zh ? "把源码复制进你的代码库并长期维护" : "Copy the source into your codebase and maintain it as yours"}</li>
            <li>{zh ? "让 AI 编程工具帮你安装和改" : "Have AI coding tools install and adapt them"}</li>
          </ul>
        </section>
        <section>
          <h2>{zh ? "你不可以" : "You can't"}</h2>
          <ul>
            <li>{zh ? "把组件（或改名后的组件）作为组件库、模板包、素材包出售" : "Sell the components — renamed or not — as a component library, template pack, or asset bundle"}</li>
            <li>{zh ? "提供以这些组件为主要价值的付费托管服务" : "Offer a paid hosted service whose main value is these components"}</li>
          </ul>
        </section>
      </div>
      <p>
        {zh
          ? "完整法律文本见仓库根目录的 LICENSE 文件（MIT 正文 + Commons Clause 附加条款）。本页是通俗说明，不构成法律建议；与 LICENSE 冲突时以 LICENSE 为准。"
          : "The full legal text is the LICENSE file in the repo root (MIT text plus the Commons Clause rider). This page is a plain-language summary, not legal advice; if they ever disagree, LICENSE wins."}
      </p>
    </main>
  );
}
