import { Link } from "react-router-dom"
import { ArrowLeft, SearchX } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { usePageTitle } from "@/lib/use-page-title"

export function NotFoundPage() {
  usePageTitle("页面不存在")

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <div className="bg-muted grid size-14 place-items-center rounded-xl border">
        <SearchX className="text-muted-foreground size-6" />
      </div>
      <Badge variant="outline" className="mt-5 font-mono">
        404
      </Badge>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">这一页不在资产库里</h1>
      <p className="text-muted-foreground mt-2 max-w-md text-sm">
        链接可能已被重命名，或者该案例尚未归档。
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
