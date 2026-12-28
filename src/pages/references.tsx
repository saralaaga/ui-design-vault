import { ArrowUpRight, BookOpen, ExternalLink } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { referenceId, vault } from "@/lib/data"
import { usePageTitle } from "@/lib/use-page-title"
import { proseClass } from "@/pages/entry"

export function ReferencesPage() {
  usePageTitle("参考档案")

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs">REFERENCES / SOURCES</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">参考档案</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed sm:text-base">
          被引用过的原始笔记与规范。这里保留原文，不做二次总结；当来源、日期或动机无法确认时，
          会在案例页标注证据缺口。
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="font-mono font-normal">
          {vault.references.length} files
        </Badge>
        <Badge variant="outline" className="font-normal">
          原文 Markdown 可下载
        </Badge>
        <Badge variant="outline" className="font-normal">
          无追踪
        </Badge>
      </div>

      <Card className="mt-8 gap-0 py-0">
        <CardHeader className="border-b p-5">
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="size-4" />
            原文索引
          </CardTitle>
          <p className="text-muted-foreground text-xs">
            展开查看完整内容；文件同时提供原始 Markdown。
          </p>
        </CardHeader>
        <CardContent className="px-5">
          <Accordion type="multiple" defaultValue={vault.references.slice(0, 1).map((ref) => referenceId(ref.file))}>
            {vault.references.map((reference) => {
              const id = referenceId(reference.file)
              return (
                <AccordionItem key={reference.file} value={id} id={id} className="scroll-mt-24">
                  <AccordionTrigger className="min-w-0 py-5 hover:no-underline">
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5 pr-2 text-left">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold sm:text-base">{reference.title}</span>
                        <Badge variant="secondary" className="font-mono text-[10px] font-normal">
                          {reference.file}
                        </Badge>
                      </span>
                      <span className="text-muted-foreground line-clamp-2 text-xs leading-relaxed font-normal">
                        {reference.excerpt}
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-1">
                      <article
                        className={proseClass}
                        dangerouslySetInnerHTML={{ __html: reference.html }}
                      />
                      <Button variant="outline" size="sm" asChild>
                        <a href={reference.url} target="_blank" rel="noopener noreferrer">
                          原始 Markdown
                          <ExternalLink />
                        </a>
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>
        </CardContent>
      </Card>

      <Card className="mt-6 gap-0 py-0">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-sm">相关链接</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 px-5 pb-5 sm:flex-row">
          <Button variant="outline" size="sm" asChild className="justify-between sm:flex-1">
            <a
              href="https://github.com/saralaaga/StudyRoom"
              target="_blank"
              rel="noopener noreferrer"
            >
              StudyRoom 源仓库
              <ArrowUpRight />
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild className="justify-between sm:flex-1">
            <a
              href="https://github.com/saralaaga/ui-design-vault"
              target="_blank"
              rel="noopener noreferrer"
            >
              本站仓库
              <ArrowUpRight />
            </a>
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}
