import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  FileCode2,
  Info,
  Monitor,
  RotateCw,
  Smartphone,
  TriangleAlert,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { StatusBadge } from "@/components/status-badge"
import { componentHref, vault, type VaultComponent } from "@/lib/data"
import { usePageTitle } from "@/lib/use-page-title"
import { cn } from "@/lib/utils"
import { proseClass } from "@/pages/entry"

export function ComponentPage() {
  const { slug } = useParams()
  const component = vault.components.find((item) => item.slug === slug)

  if (!component) return <MissingComponent slug={slug} />
  return <ComponentDetail component={component} />
}

function ComponentDetail({ component }: { component: VaultComponent }) {
  usePageTitle(component.title)
  const [copied, setCopied] = useState(false)
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop")
  const [reloadKey, setReloadKey] = useState(0)

  const sourceEntry = vault.entries.find((entry) => entry.id === component.sourceEntry)
  const related = vault.components
    .filter((item) => item.category === component.category && item.slug !== component.slug)
    .slice(0, 3)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(component.codeSnippet)
    } catch {
      const textarea = document.createElement("textarea")
      textarea.value = component.codeSnippet
      textarea.setAttribute("readonly", "")
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/components/">组件</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`/components/?category=${component.category}`}>{component.categoryName}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{component.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mt-6 border-b pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="font-normal">{component.categoryName}</Badge>
          <StatusBadge status={component.status} />
          <span className="text-muted-foreground font-mono text-xs">{component.category}</span>
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {component.title}
        </h1>
        <p className="text-muted-foreground mt-3 max-w-3xl text-sm leading-relaxed sm:text-base">
          {component.summary}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/entries/${component.sourceEntry}/`}>
              来源案例 · {component.sourceEntry}
              <ArrowUpRight />
            </Link>
          </Button>
          <span className="text-muted-foreground font-mono text-[11px]">{component.sourceFile}</span>
        </div>
      </header>

      {component.evidenceGap ? (
        <Alert className="mt-6">
          <Info />
          <AlertTitle>证据缺口</AlertTitle>
          <AlertDescription>{component.evidenceGap}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-8">
          <Card className="gap-0 py-0">
            <CardHeader className="gap-2 border-b p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm">可运行预览</CardTitle>
                <div className="flex items-center gap-1">
                  <Button
                    variant={viewport === "desktop" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewport("desktop")}
                    aria-pressed={viewport === "desktop"}
                    aria-label="桌面宽度预览"
                  >
                    <Monitor />
                    桌面
                  </Button>
                  <Button
                    variant={viewport === "mobile" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setViewport("mobile")}
                    aria-pressed={viewport === "mobile"}
                    aria-label="移动宽度预览"
                  >
                    <Smartphone />
                    移动
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setReloadKey((value) => value + 1)}
                    aria-label="重新载入预览"
                  >
                    <RotateCw />
                  </Button>
                  <Button variant="ghost" size="icon" asChild aria-label="在新标签页打开预览">
                    <a href={component.previewUrl} target="_blank" rel="noopener noreferrer">
                      <ArrowUpRight />
                    </a>
                  </Button>
                </div>
              </div>
              <p className="text-muted-foreground font-mono text-[10px]">
                {component.previewUrl}
              </p>
            </CardHeader>
            <CardContent className="p-4 sm:p-5">
              <div
                className={cn(
                  "mx-auto overflow-hidden rounded-lg border bg-muted/30 transition-[max-width]",
                  viewport === "mobile" ? "max-w-[390px]" : "max-w-full",
                )}
              >
                <iframe
                  key={reloadKey}
                  src={component.previewUrl}
                  title={`${component.title} 可运行预览`}
                  loading="lazy"
                  className="h-[460px] w-full bg-[#f4f1ea] sm:h-[520px]"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="flex-row items-center justify-between gap-2 border-b p-4 sm:p-5">
              <div>
                <CardTitle className="text-sm">代码片段</CardTitle>
                <p className="text-muted-foreground mt-1 font-mono text-[10px]">
                  snippet.html · HTML + CSS，最小适配
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={copyCode} aria-live="polite">
                {copied ? <Check /> : <Copy />}
                {copied ? "已复制" : "复制代码"}
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <pre className="max-h-[520px] overflow-auto bg-muted/40 p-4 text-xs leading-relaxed">
                <code className="font-mono whitespace-pre">{component.codeSnippet}</code>
              </pre>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b p-4 sm:p-5">
              <CardTitle className="text-sm">变体与状态</CardTitle>
            </CardHeader>
            <CardContent className="divide-y p-0">
              {component.variants.length > 0 ? (
                component.variants.map((variant) => (
                  <div key={variant.name} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-6 sm:px-5">
                    <span className="shrink-0 font-mono text-xs font-medium sm:w-32">{variant.name}</span>
                    <span className="text-muted-foreground text-sm leading-relaxed">{variant.note}</span>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground px-5 py-4 text-sm">原稿只有一个固定状态。</p>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card className="gap-0 py-0">
              <CardHeader className="border-b p-4">
                <CardTitle className="text-sm">使用说明与边界</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ul className="text-muted-foreground space-y-2 text-sm leading-relaxed">
                  {component.usage.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true" className="bg-foreground/40 mt-2 size-1 shrink-0 rounded-full" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0">
              <CardHeader className="border-b p-4">
                <CardTitle className="text-sm">可访问性</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm leading-relaxed">{component.a11y}</p>
              </CardContent>
            </Card>
          </div>

          {component.sections.length > 0 ? (
            <Card className="gap-0 py-0">
              <CardHeader className="border-b p-4 sm:p-5">
                <CardTitle className="text-sm">提取备注</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-5">
                <div className={proseClass} dangerouslySetInnerHTML={{ __html: component.sections.map((section) => section.html).join("\n") }} />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4">
          <Card className="gap-0 py-0">
            <CardHeader className="border-b p-5 pb-3">
              <CardTitle className="text-sm">来源</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5">
              <div>
                <p className="text-muted-foreground text-xs">来源案例</p>
                <Link
                  to={`/entries/${component.sourceEntry}/`}
                  className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
                >
                  {sourceEntry?.title ?? component.sourceEntry}
                  <ArrowUpRight className="size-3.5" />
                </Link>
                <p className="text-muted-foreground mt-0.5 font-mono text-[10px]">{component.sourceEntry}</p>
              </div>
              <Separator />
              <div>
                <p className="text-muted-foreground text-xs">源文件</p>
                <p className="mt-0.5 font-mono text-[11px] break-all">{component.sourceFile}</p>
              </div>
              <Separator />
              <div>
                <p className="text-muted-foreground text-xs">选择器 / 行号</p>
                <p className="mt-0.5 font-mono text-[11px] leading-relaxed break-words">{component.sourceRef}</p>
              </div>
              {sourceEntry?.tokenSlug ? (
                <>
                  <Separator />
                  <Link
                    to={`/tokens/#${sourceEntry.tokenSlug}`}
                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline"
                  >
                    相关 tokens · {sourceEntry.tokenSlug}
                    <ArrowUpRight className="size-3" />
                  </Link>
                </>
              ) : null}
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b p-5 pb-3">
              <CardTitle className="text-sm">文件</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <ul className="space-y-0.5">
                {component.files.map((file) => (
                  <li key={file.path}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:bg-accent group flex items-center gap-2 rounded-md px-2 py-2 transition-colors"
                    >
                      <FileCode2 className="text-muted-foreground size-3.5 shrink-0" />
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px]">{file.path}</span>
                      <ArrowUpRight className="text-muted-foreground size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b p-5 pb-3">
              <CardTitle className="text-sm">标签</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5 p-5">
              {component.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="font-normal">{tag}</Badge>
              ))}
            </CardContent>
          </Card>

          {related.length > 0 ? (
            <Card className="gap-0 py-0">
              <CardHeader className="border-b p-5 pb-3">
                <CardTitle className="text-sm">同分类组件</CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <ul className="space-y-0.5">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={componentHref(item)}
                        className="hover:bg-accent flex items-center justify-between gap-2 rounded-md px-2 py-2 text-sm transition-colors"
                      >
                        <span className="truncate">{item.title}</span>
                        <ArrowUpRight className="text-muted-foreground size-3.5 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          {component.status === "experiment" ? (
            <Alert>
              <TriangleAlert />
              <AlertTitle>实验稿</AlertTitle>
              <AlertDescription>
                这个组件来自尚未定稿的方向，只保留结构与状态表达，不代表最终设计规范。
              </AlertDescription>
            </Alert>
          ) : null}
        </aside>
      </div>
    </main>
  )
}

function MissingComponent({ slug }: { slug?: string }) {
  usePageTitle("组件不存在")
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <Badge variant="outline" className="font-mono">404 / component</Badge>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">找不到这个组件</h1>
      <p className="text-muted-foreground mt-2 max-w-md text-sm">
        链接可能已变更，或组件尚未归档{slug ? `：${slug}` : ""}。
      </p>
      <Button className="mt-6" asChild>
        <Link to="/components/">
          <ArrowLeft />
          返回组件库
        </Link>
      </Button>
    </main>
  )
}
