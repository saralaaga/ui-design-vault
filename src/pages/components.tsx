import { useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { ArrowUpRight, Boxes, Layers, Search, SearchX, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/status-badge"
import {
  componentCategories,
  componentHref,
  sourceEntries,
  vault,
  type VaultComponent,
} from "@/lib/data"
import { usePageTitle } from "@/lib/use-page-title"
import { cn } from "@/lib/utils"

export function ComponentsPage() {
  usePageTitle("组件")
  const [params, setParams] = useSearchParams()

  const category = params.get("category") ?? "all"
  const query = params.get("q") ?? ""

  const categories = useMemo(() => componentCategories(vault.components), [])
  const sources = useMemo(() => sourceEntries(vault.components), [])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return vault.components.filter((component) => {
      const matchCategory = category === "all" || component.category === category
      const haystack = [
        component.slug,
        component.title,
        component.summary,
        component.categoryName,
        component.category,
        component.sourceEntry,
        ...component.tags,
      ]
        .join(" ")
        .toLowerCase()
      const matchQuery = !normalized || haystack.includes(normalized)
      return matchCategory && matchQuery
    })
  }, [category, query])

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (!value || value === "all") next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const groups = categories
    .map((item) => ({
      ...item,
      items: filtered.filter((component) => component.category === item.key),
    }))
    .filter((group) => group.items.length > 0)

  const activeFilters = category !== "all" || query !== ""

  return (
    <main>
      <section className="border-b">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1.5 py-1">
              <Boxes className="size-3" />
              Component library · Vol. 01
            </Badge>
            <span className="text-muted-foreground font-mono text-xs">extracted, not redrawn</span>
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            从案例里拆出来的组件
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
            每个组件都来自已归档案例的真实 demo，保留原有 HTML/CSS 与交互状态，并标注来源文件、选择器与证据缺口。
            预览是独立页面，代码片段可直接复制。
          </p>

          <dl className="mt-8 grid grid-cols-3 gap-3 sm:max-w-lg">
            <Stat label="组件" value={vault.components.length} note="components" />
            <Stat label="分类" value={categories.length} note="categories" />
            <Stat label="来源案例" value={sources.length} note="source entries" />
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        <Card className="gap-0 py-0">
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="按组件分类筛选">
                <FilterPill
                  active={category === "all"}
                  onClick={() => setParam("category", "all")}
                  label="全部分类"
                  count={vault.components.length}
                />
                {categories.map((item) => (
                  <FilterPill
                    key={item.key}
                    active={category === item.key}
                    onClick={() => setParam("category", item.key)}
                    label={item.name}
                    count={item.count}
                  />
                ))}
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setParam("q", event.target.value)}
                  placeholder="搜索组件、分类或来源…"
                  aria-label="搜索组件"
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
                ) : null}
              </div>
            </div>

            <div className="text-muted-foreground flex items-center justify-between border-t pt-3 font-mono text-[11px]">
              <span>
                {String(filtered.length).padStart(2, "0")} / {String(vault.components.length).padStart(2, "0")} components
              </span>
              {activeFilters ? (
                <button
                  type="button"
                  onClick={() => setParams({}, { replace: true })}
                  className="hover:text-foreground underline underline-offset-4 transition-colors"
                >
                  清除筛选
                </button>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {groups.length > 0 ? (
          <div className="mt-10 space-y-12">
            {groups.map((group) => (
              <section key={group.key} id={`category-${group.key}`} aria-labelledby={`category-${group.key}-title`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3">
                  <div className="flex items-center gap-2">
                    <h2 id={`category-${group.key}-title`} className="text-lg font-semibold tracking-tight">
                      {group.name}
                    </h2>
                    <span className="text-muted-foreground font-mono text-[11px]">{group.key}</span>
                  </div>
                  <span className="text-muted-foreground font-mono text-[11px]">
                    {String(group.items.length).padStart(2, "0")} components
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((component) => (
                    <ComponentCard key={component.slug} component={component} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-20 text-center">
            <SearchX className="text-muted-foreground size-8" />
            <h3 className="mt-4 text-base font-semibold">没有符合条件的组件</h3>
            <p className="text-muted-foreground mt-1 text-sm">换个分类或清除搜索后再试。</p>
            <Button variant="outline" size="sm" className="mt-5" onClick={() => setParams({}, { replace: true })}>
              清除全部筛选
            </Button>
          </div>
        )}
      </section>
    </main>
  )
}

function Stat({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="rounded-lg border bg-background p-3">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
        {String(value).padStart(2, "0")}
      </dd>
      <dd className="text-muted-foreground font-mono text-[10px]">{note}</dd>
    </div>
  )
}

function FilterPill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "focus-visible:ring-ring/50 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors outline-none focus-visible:ring-[3px]",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
    >
      {label}
      <span className={cn("font-mono text-[10px]", active ? "opacity-70" : "opacity-60")}>
        {String(count).padStart(2, "0")}
      </span>
    </button>
  )
}

function ComponentCard({ component }: { component: VaultComponent }) {
  return (
    <Link
      to={componentHref(component)}
      className="group focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-[3px]"
      aria-label={`查看组件：${component.title}（${component.categoryName}）`}
    >
      <Card className="hover:border-foreground/20 h-full gap-0 overflow-hidden py-0 transition-colors">
        <div className="bg-muted/40 relative aspect-[16/10] overflow-hidden border-b">
          <iframe
            src={component.previewUrl}
            title={`${component.title} 预览`}
            loading="lazy"
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none h-full w-full bg-[#f4f1ea]"
          />
          <div className="absolute top-3 right-3 opacity-0 transition-opacity group-hover:opacity-100">
            <ArrowUpRight className="text-foreground/60 size-4" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base leading-snug font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">
              {component.title}
            </h3>
            <StatusBadge status={component.status} className="shrink-0" />
          </div>
          <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">{component.summary}</p>
          <div className="text-muted-foreground mt-auto flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[10px]">
            <Badge variant="secondary" className="mr-1 font-sans font-normal">
              {component.categoryName}
            </Badge>
            <Layers className="size-3" />
            {component.sourceEntry}
            <span aria-hidden="true">·</span>
            {component.variants.length} 个状态
          </div>
        </div>
      </Card>
    </Link>
  )
}
