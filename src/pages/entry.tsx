import type { ReactNode } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Info,
  Link2,
  TriangleAlert,
  XCircle,
} from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StatusBadge } from "@/components/status-badge"
import { vault, type VaultEntry, type VaultToken } from "@/lib/data"
import { usePageTitle } from "@/lib/use-page-title"

const proseClass =
  "prose prose-zinc prose-sm sm:prose-base max-w-none prose-headings:tracking-tight prose-headings:scroll-mt-24 prose-a:text-foreground prose-a:underline prose-a:underline-offset-4 prose-strong:text-foreground prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:text-[0.85em] prose-code:font-normal prose-code:before:content-none prose-code:after:content-none prose-pre:bg-muted prose-pre:text-foreground prose-blockquote:border-l-2 prose-blockquote:font-normal prose-blockquote:not-italic prose-table:text-sm prose-th:font-medium"

export function EntryPage() {
  const { slug } = useParams()
  const entry = vault.entries.find((item) => item.id === slug)

  if (!entry) {
    return <MissingEntry slug={slug} />
  }

  return <EntryDetail entry={entry} token={vault.tokens.find((item) => item.slug === entry.tokenSlug)} />
}

function EntryDetail({ entry, token }: { entry: VaultEntry; token?: VaultToken }) {
  usePageTitle(entry.title)

  const repo = entry.source.repo?.replace(/\.git$/, "")
  const repoUrl = repo?.startsWith("http") ? repo : repo ? `https://github.com/${repo}` : null

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">案例索引</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{entry.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mt-6 border-b pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={entry.status} />
          <span className="text-muted-foreground font-mono text-xs">{entry.date}</span>
          <span className="text-muted-foreground font-mono text-xs">
            / #{String(entry.order).padStart(2, "0")}
          </span>
          <span className="text-muted-foreground hidden text-xs sm:inline">
            · {entry.statusNote}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          {entry.title}
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">{entry.subtitle}</p>
        <p className="text-muted-foreground mt-5 max-w-3xl text-base leading-relaxed">
          {entry.summary}
        </p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {entry.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="font-normal">
              {tag}
            </Badge>
          ))}
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <div className="space-y-3">
            {entry.verdict ? (
              <Alert>
                <CheckCircle2 className="text-emerald-600" />
                <AlertTitle>评审结论</AlertTitle>
                <AlertDescription>{entry.verdict}</AlertDescription>
              </Alert>
            ) : null}

            {entry.rejectionReason ? (
              <Alert variant="destructive">
                <XCircle />
                <AlertTitle>
                  拒绝原因
                  {entry.rejectedAt ? (
                    <span className="text-muted-foreground ml-2 font-mono text-xs font-normal">
                      {entry.rejectedAt}
                    </span>
                  ) : null}
                </AlertTitle>
                <AlertDescription>{entry.rejectionReason}</AlertDescription>
              </Alert>
            ) : null}

            {entry.evidenceGap ? (
              <Alert>
                <TriangleAlert className="text-amber-600" />
                <AlertTitle>证据缺口</AlertTitle>
                <AlertDescription>{entry.evidenceGap}</AlertDescription>
              </Alert>
            ) : null}

            {entry.pending ? (
              <Alert>
                <Info className="text-blue-600" />
                <AlertTitle>待确认</AlertTitle>
                <AlertDescription>{entry.pending}</AlertDescription>
              </Alert>
            ) : null}
          </div>

          {entry.demoUrl ? (
            <Card className="gap-0 overflow-hidden py-0">
              <CardHeader className="flex flex-col items-start gap-3 space-y-0 border-b p-5 sm:flex-row sm:justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-base">可运行 Demo</CardTitle>
                  <p className="text-muted-foreground text-xs">
                    自包含 HTML · 在 iframe 中运行 · 375px 画布
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild className="shrink-0">
                  <a href={entry.demoUrl} target="_blank" rel="noopener noreferrer">
                    新标签打开
                    <ExternalLink />
                  </a>
                </Button>
              </CardHeader>
              <CardContent className="bg-muted/40 hairline-grid p-4 sm:p-6">
                <div className="mx-auto w-full max-w-[400px] overflow-hidden rounded-[1.75rem] border-[6px] border-zinc-900 bg-zinc-900 shadow-xl">
                  <iframe
                    src={entry.demoUrl}
                    title={`${entry.title} 的可运行 demo`}
                    loading="lazy"
                    className="block h-[600px] w-full rounded-[1.3rem] bg-white sm:h-[720px]"
                  />
                </div>
                <p className="text-muted-foreground mt-4 text-center text-xs">
                  Demo 内容可滚动。若需全屏体验，请使用「新标签打开」。
                </p>
              </CardContent>
            </Card>
          ) : null}

          {entry.sections.length > 0 ? (
            <Card className="gap-0 overflow-hidden py-0">
              <CardHeader className="border-b p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <CardTitle className="text-base">拆解笔记</CardTitle>
                    <p className="text-muted-foreground text-xs">
                      原始 notes.md 按章节渲染，未改写事实内容
                    </p>
                  </div>
                  <Badge variant="outline" className="font-mono font-normal">
                    notes.md
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 sm:p-6">
                <Tabs defaultValue={entry.sections[0].id}>
                  <TabsList className="mb-2 grid h-auto w-full grid-cols-2 gap-1 p-1 sm:grid-cols-4">
                    {entry.sections.map((section) => (
                      <TabsTrigger key={section.id} value={section.id} className="h-8">
                        {section.title}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {entry.sections.map((section) => (
                    <TabsContent key={section.id} value={section.id} className="pt-4">
                      <article
                        className={proseClass}
                        dangerouslySetInnerHTML={{ __html: section.html }}
                      />
                    </TabsContent>
                  ))}
                </Tabs>
              </CardContent>
            </Card>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">
                <ArrowLeft />
                返回案例索引
              </Link>
            </Button>
            {entry.screenshotUrl ? (
              <Button variant="outline" size="sm" asChild>
                <a href={entry.screenshotUrl} target="_blank" rel="noopener noreferrer">
                  查看完整截图
                  <ArrowUpRight />
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="gap-0 py-0">
            <CardHeader className="p-5 pb-3">
              <CardTitle className="text-sm">档案</CardTitle>
            </CardHeader>
            <CardContent className="space-y-0 px-5 pb-5">
              <MetaRow label="状态">
                <StatusBadge status={entry.status} withDot={false} />
              </MetaRow>
              <MetaRow label="日期">
                <span className="font-mono text-xs">{entry.date}</span>
              </MetaRow>
              <MetaRow label="序号">
                <span className="font-mono text-xs">#{String(entry.order).padStart(2, "0")}</span>
              </MetaRow>
              {entry.source.branch ? (
                <MetaRow label="分支">
                  {repoUrl ? (
                    <a
                      href={`${repoUrl}/tree/${entry.source.branch}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs underline-offset-4 hover:underline"
                    >
                      {entry.source.branch}
                      <ArrowUpRight className="size-3" />
                    </a>
                  ) : (
                    <span className="font-mono text-xs">{entry.source.branch}</span>
                  )}
                </MetaRow>
              ) : null}
              {entry.source.commit ? (
                <MetaRow label="提交">
                  {repoUrl ? (
                    <a
                      href={`${repoUrl}/commit/${entry.source.commit}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs underline-offset-4 hover:underline"
                    >
                      {entry.source.commit.slice(0, 7)}
                      <ArrowUpRight className="size-3" />
                    </a>
                  ) : (
                    <span className="font-mono text-xs">{entry.source.commit.slice(0, 7)}</span>
                  )}
                </MetaRow>
              ) : null}
              {entry.source.prs?.length ? (
                <MetaRow label="PR">
                  <span className="flex flex-wrap justify-end gap-2">
                    {entry.source.prs.map((pr) => (
                      <a
                        key={pr}
                        href={`${repoUrl}/pull/${pr}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs underline-offset-4 hover:underline"
                      >
                        #{pr}
                      </a>
                    ))}
                  </span>
                </MetaRow>
              ) : null}
              {entry.source.issues?.length ? (
                <MetaRow label="Issue">
                  <span className="flex flex-wrap justify-end gap-2">
                    {entry.source.issues.map((issue) => (
                      <a
                        key={issue}
                        href={`${repoUrl}/issues/${issue}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs underline-offset-4 hover:underline"
                      >
                        #{issue}
                      </a>
                    ))}
                  </span>
                </MetaRow>
              ) : null}
            </CardContent>
          </Card>

          {token ? (
            <Card className="gap-0 py-0">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-sm">Design tokens</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 px-5 pb-5">
                <div>
                  <p className="text-sm font-medium">{token.name}</p>
                  {token.description ? (
                    <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                      {token.description}
                    </p>
                  ) : null}
                </div>
                <TokenPreview token={token} />
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link to={`/tokens/#${token.slug}`}>
                    查看完整 tokens
                    <ArrowUpRight />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {entry.files.length > 0 ? (
            <Card className="gap-0 py-0">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-sm">文件</CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-3">
                <ul className="space-y-0.5">
                  {entry.files.map((file) => (
                    <li key={file.path}>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:bg-accent group flex items-start gap-2 rounded-md px-2 py-2 transition-colors"
                      >
                        <FileIcon kind={file.kind} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-medium">{file.label}</span>
                          <span className="text-muted-foreground block truncate font-mono text-[10px]">
                            {file.path}
                          </span>
                        </span>
                        <ArrowUpRight className="text-muted-foreground mt-0.5 size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          {entry.sourceUrls.length > 0 ? (
            <Card className="gap-0 py-0">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Link2 className="size-4" />
                  来源链接
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 px-5 pb-5">
                {entry.sourceUrls.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={url}
                    className="bg-muted/50 hover:bg-muted block rounded-md border px-2.5 py-2 transition-colors"
                  >
                    <span className="block truncate text-xs font-medium">
                      {sourceLabel(url)}
                    </span>
                    <span className="text-muted-foreground block truncate font-mono text-[10px]">
                      {sourcePath(url)}
                    </span>
                  </a>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {entry.screenshotUrl ? (
            <Card className="gap-0 overflow-hidden py-0">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="text-sm">截图</CardTitle>
              </CardHeader>
              <a
                href={entry.screenshotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group block border-t"
                aria-label="打开完整截图"
              >
                <img
                  src={entry.screenshotUrl}
                  alt={`${entry.title} 的完整界面截图`}
                  loading="lazy"
                  className="max-h-80 w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.01]"
                />
                <span className="text-muted-foreground flex items-center justify-between px-5 py-3 text-xs">
                  原始 PNG · 780px 宽
                  <ArrowUpRight className="size-3.5" />
                </span>
              </a>
            </Card>
          ) : null}

          {repoUrl ? (
            <Button variant="outline" className="w-full" asChild>
              <a href={repoUrl} target="_blank" rel="noopener noreferrer">
                查看 StudyRoom 源仓库
                <ExternalLink />
              </a>
            </Button>
          ) : null}
        </aside>
      </div>
    </main>
  )
}

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 py-2.5">
        <span className="text-muted-foreground shrink-0 text-xs">{label}</span>
        <span className="min-w-0 text-right">{children}</span>
      </div>
      <Separator />
    </>
  )
}

function FileIcon({ kind }: { kind: string }) {
  const className = "text-muted-foreground mt-0.5 size-3.5 shrink-0"
  if (kind === "screenshot" || kind === "image") return <ImageIcon className={className} />
  if (kind === "demo") return <FileCode2 className={className} />
  return <FileText className={className} />
}

function TokenPreview({ token }: { token: VaultToken }) {
  const groups = Object.entries(token.tokens).slice(0, 4)
  if (!groups.length) return null
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {groups.map(([name, value]) => {
        const color = findColor(value)
        return (
          <div key={name} className="bg-muted/50 flex items-center gap-1.5 rounded-md border px-2 py-1.5">
            {color ? (
              <span
                aria-hidden="true"
                className="size-3.5 shrink-0 rounded-[3px] border"
                style={{ background: color }}
              />
            ) : (
              <span className="bg-muted-foreground/30 size-3.5 shrink-0 rounded-[3px]" />
            )}
            <span className="text-muted-foreground truncate font-mono text-[10px]">{name}</span>
          </div>
        )
      })}
      {Object.keys(token.tokens).length > 4 ? (
        <div className="text-muted-foreground col-span-2 px-1 text-[10px]">
          +{Object.keys(token.tokens).length - 4} groups
        </div>
      ) : null}
    </div>
  )
}

function sourceLabel(url: string) {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace(/^www\./, "")
  } catch {
    return "链接"
  }
}

function sourcePath(url: string) {
  try {
    const parsed = new URL(url)
    return `${parsed.pathname}${parsed.search}`.replace(/\/$/, "") || "/"
  } catch {
    return url
  }
}

function findColor(value: unknown): string | null {
  if (typeof value === "string") {
    const hex = value.match(/#[0-9a-fA-F]{3,8}\b/)
    if (hex) return hex[0]
    if (value.includes("gradient")) return value
    return null
  }
  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) {
      const found = findColor(nested)
      if (found) return found
    }
  }
  return null
}

function MissingEntry({ slug }: { slug?: string }) {
  usePageTitle("案例不存在")
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <Badge variant="outline" className="font-mono">
        404 / entry
      </Badge>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">找不到这个案例</h1>
      <p className="text-muted-foreground mt-2 max-w-md text-sm">
        链接可能已变更，或案例尚未归档
        {slug ? `：${slug}` : ""}。
      </p>
      <Button className="mt-6" asChild>
        <Link to="/">
          <ArrowLeft />
          返回案例索引
        </Link>
      </Button>
    </main>
  )
}

export { proseClass }
