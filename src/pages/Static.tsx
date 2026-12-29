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
        <strong>{zh ? "状态：规划中，尚未上线。" : "Status: planned, not live yet."}</strong>{" "}
        {zh
          ? "只读 MCP 服务是 1.5 期能力，验证通过后才会部署。现在没有可用的 MCP 端点——下面是它将提供的工具，以及今天就能用的替代方式。"
          : "The read-only MCP server is a phase-1.5 item and ships only if validation passes. There is no live MCP endpoint today — below is what it will offer, and what already works instead."}
      </div>

      <h2>{zh ? "计划中的 MCP 工具（只读）" : "Planned MCP tools (read-only)"}</h2>
      <ul className="tool-list">
        <li><code>search</code> — {zh ? "按用途、分类、标签搜组件" : "find components by purpose, category, or tag"}</li>
        <li><code>get_docs</code> — {zh ? "拿一个组件的参数、许可和质量标记" : "props, license, and quality flags for one component"}</li>
        <li><code>get_source</code> — {zh ? "拿完整的 TSX 源码，直接写进项目" : "the full TSX source, ready to write into a project"}</li>
      </ul>
      <p>
        {zh
          ? "免费、限流、无需账号。付费鉴权只会在验证通过、真的有 Pro 组件之后才考虑。"
          : "Free, rate-limited, no account. Paid auth is only on the table after validation passes and a Pro set exists."}
      </p>

      <h2>{zh ? "今天就能用的" : "What works today"}</h2>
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
        <li>{zh ? "每个组件详情页的「复制 AI 提示词」按钮——把提示词粘给你的 AI 工具即可。" : "The “Copy AI prompt” button on every component page — paste it to your AI tool and it installs the component for you."}</li>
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
      <h1>{zh ? "现在免费，Pro 还不存在" : "Free now. Pro doesn't exist yet."}</h1>
      <p className="lede">
        {zh
          ? "验证期所有组件免费，MIT + Commons Clause：可商用、不可转卖组件本身。我们先看有没有人真的用，再决定要不要做付费版。"
          : "During validation everything is free under MIT + Commons Clause: use it commercially, don't resell the components themselves. First we find out if anyone actually uses this — then we talk about a paid tier."}
      </p>

      <div className="price-grid">
        <article className="price-card is-live">
          <h2>{zh ? "免费版" : "Free"}</h2>
          <p className="price-card__amount">$0</p>
          <ul>
            <li>{zh ? "全部验证版组件" : "Every validation component"}</li>
            <li>{zh ? "复制源码 / AI 提示词 / shadcn 安装" : "Copy source, AI prompt, or shadcn install"}</li>
            <li>{zh ? "可商用（MIT + Commons Clause）" : "Commercial use (MIT + Commons Clause)"}</li>
          </ul>
          <a className="copy-btn copy-btn--primary" href="#/library">{zh ? "去组件库" : "Browse the library"}</a>
        </article>
        <article className="price-card">
          <h2>Pro</h2>
          <p className="price-card__amount">{zh ? "待定" : "TBD"}</p>
          <ul>
            <li>{zh ? "更复杂的闭源组件（如果做的话）" : "Heavier, closed components — if we build them"}</li>
            <li>{zh ? "MCP 鉴权与更高限流" : "MCP auth and higher rate limits"}</li>
            <li>{zh ? "价格、收款方式都还没定" : "Price and payment method not decided"}</li>
          </ul>
          <p className="price-card__note">
            {zh ? "不接支付、不收卡。想第一时间知道，留个邮箱进候补名单：" : "No checkout, no cards. Want first word if it happens? Leave an email for the waitlist:"}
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
              {status === "ok" && (zh ? "✓ 已加入。Pro 有消息时第一个通知你。" : "✓ You're on the list. We'll email you first if Pro happens.")}
              {status === "duplicate" && (zh ? "这个邮箱已经在候补名单里了。" : "That email is already on the waitlist.")}
              {status === "invalid" && (zh ? "邮箱格式看起来不对，再检查一下。" : "That email doesn't look right — check it and retry.")}
              {status === "offline" && (zh ? "后端还没接上（本地预览时正常）。可以改用邮件加入：" : "Backend not reachable (normal in local preview). Join by email instead:")}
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
