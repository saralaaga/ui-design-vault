import { useEffect, useMemo, useRef } from "react"
import { Link, useSearchParams } from "react-router-dom"
import {
  ArrowDown,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  FileText,
  Layers,
  Search,
  SearchX,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EntryCard } from "@/components/entry-card"
import {
  allTags,
  componentCategories,
  statusCounts,
  vault,
  type EntryStatus,
} from "@/lib/data"
import { usePageTitle } from "@/lib/use-page-title"
import { cn } from "@/lib/utils"

type StatusFilter = "all" | EntryStatus

const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "experiment", label: "Experiment" },
]

const method = [
  {
    step: "01",
    title: "参考",
    body: "记录公开规范、项目内评审与业务场景。找不到原始证据的地方明确标注「待确认」，不补写动机。",
  },
  {
    step: "02",
    title: "拆解",
    body: "把感受落到颜色、层级、阴影、排版与动效参数，并整理成可复用的 design tokens。",
  },
  {
    step: "03",
    title: "试做与结论",
    body: "保留可运行的 demo，说明接受或拒绝的理由、适用边界，以及哪些部分不要照搬。",
  },
]

export function HomePage() {
  usePageTitle()
  const [params, setParams] = useSearchParams()
  const searchRef = useRef<HTMLInputElement>(null)

  const status = (params.get("status") ?? "all") as StatusFilter
  const tag = params.get("tag") ?? "all"
  const query = params.get("q") ?? ""

  const counts = statusCounts(vault.entries)
  const tags = useMemo(() => allTags(vault.entries), [])
  const categories = useMemo(() => componentCategories(vault.components), [])
  const accepted = counts.accepted

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return vault.entries.filter((entry) => {
      const matchStatus = status === "all" || entry.status === status
      const matchTag = tag === "all" || entry.tags.includes(tag)
      const haystack = [entry.title, entry.subtitle, entry.summary, ...entry.tags]
        .join(" ")
        .toLowerCase()
      const matchQuery = !normalized || haystack.includes(normalized)
      return matchStatus && matchTag && matchQuery
    })
  }, [status, tag, query])

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (!value || value === "all") {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setParams(next, { replace: true })
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const editing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      if (editing) return
      event.preventDefault()
      searchRef.current?.focus()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  const activeFilters = status !== "all" || tag !== "all" || query !== ""

  return (
    <main>
      <section className="border-b">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
            <div className="max-w-2xl">
              <Badge variant="outline" className="gap-1.5 py-1">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Public archive · Vol. 01 · 2026
              </Badge>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                界面设计资产库
              </h1>
              <p className="text-muted-foreground mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                不是图片收藏，而是可复用的前端设计知识。每个方向都保留{" "}
                <span className="text-foreground font-medium">参考 → 拆解 → 试做 → 结论</span>
                ，包括被拒绝的原因、可运行的 demo 与提炼出的 tokens。
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild>
                  <a href="#entries">
                    浏览案例
                    <ArrowDown />
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/tokens/">
                    查看 tokens
                    <ArrowUpRight />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/components/">
                    组件库
                    <Boxes />
                  </Link>
                </Button>
              </div>
              <p className="text-muted-foreground mt-6 font-mono text-xs">
                所有案例来自真实项目评审 · 未做美化性改写
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Layers} label="案例" value={String(vault.entries.length).padStart(2, "0")} note="entries" href="/#entries" />
              <StatCard icon={CheckCircle2} label="已采用" value={String(accepted).padStart(2, "0")} note="accepted" href="/?status=accepted" />
              <StatCard icon={Boxes} label="组件" value={String(vault.components.length).padStart(2, "0")} note="components" href="/components/" />
              <StatCard icon={Layers} label="分类" value={String(categories.length).padStart(2, "0")} note="categories" href="/components/" />
              <StatCard icon={FileText} label="Tokens" value={String(vault.tokens.length).padStart(2, "0")} note="token sets" href="/tokens/" />
              <StatCard icon={FileText} label="参考" value={String(vault.references.length).padStart(2, "0")} note="references" href="/references/" />
            </div>
          </div>
        </div>
      </section>

      <section id="entries" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-muted-foreground font-mono text-xs">INDEX / 01</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">案例索引</h2>
            <p className="text-muted-foreground mt-2 max-w-xl text-sm">
              按状态、标签与关键词筛选。进入案例可查看完整拆解、可运行 demo 与 tokens。
            </p>
          </div>
          <p className="text-muted-foreground font-mono text-xs">
            {String(filtered.length).padStart(2, "0")} / {String(vault.entries.length).padStart(2, "0")} entries
          </p>
        </div>

        <Card className="mt-6 gap-0 py-0">
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <Tabs
                value={status}
                onValueChange={(value) => setParam("status", value)}
                className="w-full lg:w-auto"
              >
                <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:inline-flex sm:w-fit">
                  {statusTabs.map((item) => (
                    <TabsTrigger key={item.value} value={item.value} className="h-8 gap-1.5 px-3">
                      {item.label}
                      <span className="text-muted-foreground font-mono text-[10px]">
                        {String(counts[item.value]).padStart(2, "0")}
                      </span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <div className="relative w-full lg:max-w-xs">
                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setParam("q", event.target.value)}
                  placeholder="搜索标题、摘要或标签…"
                  aria-label="搜索案例"
                  className="pr-9 pl-9"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setParam("q", "")}
                    aria-label="清除搜索"
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 transition-colors"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : (
                  <kbd className="text-muted-foreground bg-muted pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border px-1.5 py-0.5 font-mono text-[10px]">
                    /
                  </kbd>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-start">
              <span className="text-muted-foreground mt-1 shrink-0 font-mono text-[11px]">TAGS</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="按标签筛选">
                <button
                  type="button"
                  onClick={() => setParam("tag", "all")}
                  aria-pressed={tag === "all"}
                  className={cn(
                    "focus-visible:ring-ring/50 rounded-full border px-2.5 py-1 text-xs transition-colors outline-none focus-visible:ring-[3px]",
                    tag === "all"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  全部
                </button>
                {tags.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setParam("tag", item)}
                    aria-pressed={tag === item}
                    className={cn(
                      "focus-visible:ring-ring/50 rounded-full border px-2.5 py-1 text-xs transition-colors outline-none focus-visible:ring-[3px]",
                      tag === item
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {filtered.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-20 text-center">
            <SearchX className="text-muted-foreground size-8" />
            <h3 className="mt-4 text-base font-semibold">没有符合条件的案例</h3>
            <p className="text-muted-foreground mt-1 text-sm">清除筛选后再试。</p>
            {activeFilters ? (
              <Button variant="outline" size="sm" className="mt-5" onClick={() => setParams({}, { replace: true })}>
                清除全部筛选
              </Button>
            ) : null}
          </div>
        )}
      </section>

      <section id="method" className="bg-muted/30 scroll-mt-20 border-y">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[340px_minmax(0,1fr)]">
            <div>
              <p className="text-muted-foreground font-mono text-xs">METHOD / 02</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                记录判断，
                <br className="hidden sm:block" />
                而不只是结果。
              </h2>
              <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
                被拒绝的方向同样保留，因为它们划出了不该再走的路。状态只表示方向是否被采用，
                不代表设计质量高低。
              </p>
              <Button variant="link" className="mt-2 h-auto px-0" asChild>
                <Link to="/references/">
                  查看来源与时间线
                  <ArrowUpRight />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {method.map((item) => (
                <Card key={item.step} className="gap-4 py-5">
                  <CardContent className="space-y-3 px-5">
                    <span className="text-muted-foreground font-mono text-xs">{item.step}</span>
                    <h3 className="text-base font-semibold">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="space-y-1">
              <p className="text-sm font-medium">技术栈</p>
              <p className="text-muted-foreground text-sm">
                React + TypeScript + Vite + Tailwind CSS + shadcn/ui（New York / Zinc）。
                纯静态输出，零外部字体、CDN 与追踪脚本。
              </p>
            </div>
            <Button variant="outline" size="sm" asChild className="shrink-0">
              <a href="https://ui.shadcn.com/docs/components" target="_blank" rel="noopener noreferrer">
                shadcn/ui 组件
                <ArrowUpRight />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  note,
  href,
}: {
  icon: typeof Layers
  label: string
  value: string
  note: string
  href?: string
}) {
  const content = (
    <Card className={cn("gap-0 py-0", href && "hover:border-foreground/20 transition-colors")}>
      <CardContent className="p-4">
        <div className="text-muted-foreground flex items-center justify-between">
          <span className="text-xs">{label}</span>
          <Icon className="size-3.5" />
        </div>
        <p className="mt-3 font-mono text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-muted-foreground mt-0.5 font-mono text-[10px]">{note}</p>
      </CardContent>
    </Card>
  )

  if (!href) return content

  return (
    <Link to={href} className="focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-[3px]">
      {content}
    </Link>
  )
}
