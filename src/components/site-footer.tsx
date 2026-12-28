import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import { vault } from "@/lib/data"

export function SiteFooter() {
  return (
    <footer className="bg-muted/30 mt-20 border-t">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-3">
            <div className="flex items-center gap-2">
              <span className="bg-primary text-primary-foreground grid size-6 place-items-center rounded-md text-[10px] font-bold">
                UDV
              </span>
              <span className="text-sm font-semibold">UI Design Vault</span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              公开的前端界面设计资产库。每个案例保留 参考 → 拆解 → 试做 → 结论，
              包括被拒绝的原因、可运行的 demo 与提炼出的 tokens。
            </p>
            <p className="text-muted-foreground text-xs">
              内容来自{" "}
              <a
                className="text-foreground underline-offset-4 hover:underline"
                href="https://github.com/saralaaga/StudyRoom"
                target="_blank"
                rel="noopener noreferrer"
              >
                StudyRoom
              </a>{" "}
              的真实设计评审，未编造决策。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-xs font-medium">浏览</span>
              <Link className="hover:underline hover:underline-offset-4" to="/">
                案例索引
              </Link>
              <Link className="hover:underline hover:underline-offset-4" to="/components/">
                组件库
              </Link>
              <Link className="hover:underline hover:underline-offset-4" to="/references/">
                参考档案
              </Link>
              <Link className="hover:underline hover:underline-offset-4" to="/tokens/">
                设计 tokens
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-xs font-medium">数据</span>
              <a className="hover:underline hover:underline-offset-4" href="/index.json">
                index.json
              </a>
              <a
                className="inline-flex items-center gap-1 hover:underline hover:underline-offset-4"
                href="https://github.com/saralaaga/ui-design-vault"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-muted-foreground text-xs font-medium">状态</span>
              <span className="text-muted-foreground">静态 · 无登录</span>
              <span className="text-muted-foreground">无 CDN · 无追踪</span>
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="text-muted-foreground flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>状态只表示设计方向是否被采用，不代表设计质量高低。</p>
          <p className="font-mono">
            Build {vault.generatedAt} · React + Vite + shadcn/ui
          </p>
        </div>
      </div>
    </footer>
  )
}
