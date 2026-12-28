import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { entryHref, type VaultEntry } from "@/lib/data"

export function EntryCard({ entry }: { entry: VaultEntry }) {
  return (
    <Link
      to={entryHref(entry)}
      className="group focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-[3px]"
      aria-label={`查看案例：${entry.title}`}
    >
      <Card className="hover:border-foreground/20 h-full gap-0 overflow-hidden py-0 transition-colors">
        <div className="bg-muted/60 relative aspect-[16/10] overflow-hidden border-b">
          {entry.screenshotUrl ? (
            <img
              src={entry.screenshotUrl}
              alt={`${entry.title} 的界面截图`}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="text-muted-foreground grid h-full place-items-center text-xs">
              暂无截图
            </div>
          )}
          <div className="from-background/70 pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t to-transparent" />
          <div className="absolute top-3 left-3">
            <StatusBadge status={entry.status} className="bg-background/95 backdrop-blur" />
          </div>
          <div className="absolute top-3 right-3">
            <span className="bg-background/95 text-muted-foreground rounded-md border px-2 py-1 font-mono text-[10px] backdrop-blur">
              {String(entry.order).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-muted-foreground font-mono text-[11px]">{entry.date}</p>
            <ArrowUpRight className="text-muted-foreground group-hover:text-foreground size-4 transition-colors" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg leading-snug font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">
              {entry.title}
            </h3>
            <p className="text-muted-foreground text-xs">{entry.subtitle}</p>
          </div>

          <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
            {entry.summary}
          </p>

          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {entry.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                {tag}
              </Badge>
            ))}
            {entry.tags.length > 4 ? (
              <Badge variant="outline" className="font-normal">
                +{entry.tags.length - 4}
              </Badge>
            ) : null}
          </div>
        </div>
      </Card>
    </Link>
  )
}
