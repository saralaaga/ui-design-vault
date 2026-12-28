import { ArrowDown, Braces, Download, Palette } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { vault, type VaultToken } from "@/lib/data"
import { usePageTitle } from "@/lib/use-page-title"

export function TokensPage() {
  usePageTitle("Design tokens")

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground font-mono text-xs">TOKENS / DESIGN SYSTEM</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Design tokens</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed sm:text-base">
          从案例中提炼的 CSS 变量与参数。数值保持原始记录，可直接复制；每个 token 文件同时提供
          JSON 原文。
        </p>
      </div>

      <Card className="mt-8 gap-0 py-0">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Palette className="size-4" />
            Token 目录
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-2 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3">
          {vault.tokens.map((token) => (
            <Link
              key={token.slug}
              to={`#${token.slug}`}
              className="bg-muted/40 hover:bg-accent group flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{token.name}</span>
                <span className="text-muted-foreground block truncate font-mono text-[10px]">
                  {token.slug}
                </span>
              </span>
              <ArrowDown className="text-muted-foreground size-3.5 shrink-0" />
            </Link>
          ))}
        </CardContent>
      </Card>

      <div className="mt-8 space-y-8">
        {vault.tokens.map((token) => (
          <TokenSection key={token.slug} token={token} />
        ))}
      </div>
    </main>
  )
}

function TokenSection({ token }: { token: VaultToken }) {
  const groups = Object.entries(token.tokens).filter(([, value]) => isRecord(value))

  return (
    <Card id={token.slug} className="scroll-mt-24 gap-0 overflow-hidden py-0">
      <CardHeader className="border-b p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg">{token.name}</CardTitle>
              <Badge variant="outline" className="font-mono text-[10px] font-normal">
                {token.slug}.json
              </Badge>
            </div>
            {token.description ? (
              <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
                {token.description}
              </p>
            ) : null}
            {token.source ? (
              <p className="text-muted-foreground font-mono text-[11px]">{token.source}</p>
            ) : null}
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0">
            <a href={token.file} download>
              <Download />
              JSON
            </a>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-2">
        {groups.map(([groupName, groupValue]) => (
          <div key={groupName} className="min-w-0 space-y-2">
            <div className="flex items-center gap-2">
              <Braces className="text-muted-foreground size-3.5" />
              <h3 className="font-mono text-xs font-medium">{groupName}</h3>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="h-8 w-[40%] font-mono text-[10px]">key</TableHead>
                    <TableHead className="h-8 font-mono text-[10px]">value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(groupValue as Record<string, unknown>).map(([key, value]) => (
                    <TableRow key={key}>
                      <TableCell className="text-muted-foreground font-mono text-[11px] whitespace-normal">
                        {key}
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <span className="flex items-center gap-2">
                          {typeof value === "string" && findColor(value) ? (
                            <span
                              aria-hidden="true"
                              className="size-3.5 shrink-0 rounded-[3px] border"
                              style={{ background: findColor(value) ?? undefined }}
                            />
                          ) : null}
                          <span className="font-mono text-[11px] break-all">
                            {typeof value === "string" ? value : JSON.stringify(value)}
                          </span>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ))}
      </CardContent>

      {token.notes?.length ? (
        <div className="border-t bg-muted/20 px-5 py-4 sm:px-6">
          <ul className="text-muted-foreground space-y-1 text-xs leading-relaxed">
            {token.notes.map((note) => (
              <li key={note} className="flex gap-2">
                <span aria-hidden="true">·</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function findColor(value: unknown): string | null {
  if (typeof value === "string") {
    const hex = value.match(/#[0-9a-fA-F]{3,8}\b/)
    if (hex) return hex[0]
    if (value.includes("gradient")) return value
    return null
  }
  if (isRecord(value)) {
    for (const nested of Object.values(value)) {
      const found = findColor(nested)
      if (found) return found
    }
  }
  return null
}
