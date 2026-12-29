# Kinely

**摸得到的动效，归你所有的代码。**

Kinely 是一小套手工调校的动画 React 组件，为人和 AI 编程工具
（Codex、Claude Code、Cursor）而做。不拼数量：每一件入库前都在
390px 手机宽度、深色与浅色模式、`prefers-reduced-motion`、
离屏暂停、键盘焦点下验过。

[English README](README.md)

## 怎么拿组件

三种方式，同一份源码：

1. **复制 TSX**：组件详情页一键复制，自包含 React + TypeScript，
   不依赖 Kinely 运行时包，也不需要动画库。
2. **复制 AI 提示词**：粘给你的 AI 编程工具，它帮你装。
3. **shadcn 一行安装：**

   ```bash
   npx shadcn@latest add https://kinely.openserve.cloud/r/aurora-field.json
   ```

   （域名是占位符，验证站地址定了再换；只改 `src/config.ts` 一处。）

AI 工具可读 [`llms.txt`](public/llms.txt) 与
[`catalog.json`](public/catalog.json)。只读 MCP 服务
（`search` / `get_docs` / `get_source`）是 1.5 期规划，
尚未上线，站点页面上也明确写了。

## 本地运行

```bash
npm install
npm run dev        # 先生成注册表产物，再启动 Vite
npm run build      # 类型检查 + 生产构建到 dist/
npm run typecheck
```

## 架构

`registry/` 是唯一数据源：

```
registry/<slug>/component.tsx   # 组件本体，自包含
registry/<slug>/meta.json       # 名称、分类、标签、中英说明、
                                # 参数与控件、许可、质量标记
```

`scripts/generate-registry.mjs`（dev/build 前自动运行）生成
`public/catalog.json`、`public/r/<slug>.json`（shadcn 注册表条目）、
`public/llms.txt`。站点本身直接 glob 注册表，所以
**加一个组件 = 加一个文件夹**，除非它需要自定义演示舞台
（`src/components/Demo.tsx` 加一个 case）。

站点：React + TypeScript + Vite，hash 路由（静态托管不需要
SPA 回退规则），EN/中文切换，深/浅色。运行时依赖只有
`react`、`react-dom`——组件用 CSS 与 `requestAnimationFrame`，
不用动画库。

## 质量门

组件过全部门才入库：typecheck/build、桌面 + 390px 截图自查、
深/浅色、减弱动效、键盘焦点、离屏暂停、无布局抖动、
原创性/许可核查。`meta.json` 里的标记就是详情页展示的徽章。

## 许可

MIT + Commons Clause：可免费商用，不可把组件本身作为
组件库/模板包/素材包转卖。见 [LICENSE](LICENSE)。

## 管理后台（统计 + 候补名单）

站点会记录使用情况，方便看有没有新客户真的在访问：页面浏览、
组件浏览、复制、安装、候补加入。后台在 `#/admin`（导航里没有链接）。

**存什么**（`workers/analytics/`，Cloudflare Worker + D1）：
事件类型、时间、组件 slug、路径、来源页（去掉 query）、国家、
省/州和城市（由 Cloudflare 边缘提供）、是否首次访问，以及
`visitor_hash` = IP + UA 的加盐 SHA-256。**从不存原始 IP**，
无 cookie、无指纹。候补邮箱小写存储、唯一。
**保留策略：事件永久保留**（行很小），保证 12 个月与逐年统计
可用；没有清理任务。

**统计范围：** 今天 / 7 天 / 30 天 / 12 个月 / 全部，含日序列
（30 天）、月序列（全历史）、逐年汇总。热门组件/来源/国家
跟随所选范围；后台另显示最近 50 条页面访问的时间、地点、页面、
来源和新/回访状态。

**安全：** `GET /api/admin/stats` 需要 `Authorization: Bearer
<ADMIN_TOKEN>`（Worker secret，常量时间比较）。后台页面只把
token 放在 `sessionStorage`。CORS 锁定同源 + 本地开发。输入
全部校验（事件类型白名单、slug/邮箱格式、body 大小上限）；
有基础的按访客限流（尽力而为，isolate 内实现——真出现滥用
再加 Cloudflare 限流规则）。

**本地预览：** 没有 Worker 时，埋点静默无操作，候补表单显示
离线状态并提供邮件兜底，`#/admin` 显示“后端未连接”，并有
明确标注的演示数据开关（12 个月模拟数据）预览后台长相。

### 现有 D1 升级（需审查后由 miku 执行）

现有数据库先运行一次迁移，再部署 Worker；旧事件会保留，新增的
地点列对旧行保持 `NULL`。若是从更新后的 `schema.sql` 新建数据库，
已包含这两列，不要再运行此迁移。

```bash
cd workers/analytics
wrangler d1 execute kinely-analytics --remote --file=migrations/0001_add_city_region.sql
wrangler deploy
```
