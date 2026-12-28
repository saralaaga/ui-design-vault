import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { EntryStatus } from "@/lib/data"

const styles: Record<EntryStatus, string> = {
  accepted: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  experiment: "border-amber-200 bg-amber-50 text-amber-800",
}

const labels: Record<EntryStatus, string> = {
  accepted: "Accepted",
  rejected: "Rejected",
  experiment: "Experiment",
}

export function StatusBadge({
  status,
  className,
  withDot = true,
}: {
  status: EntryStatus
  className?: string
  withDot?: boolean
}) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", styles[status], className)}>
      {withDot ? (
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-full",
            status === "accepted" && "bg-emerald-500",
            status === "rejected" && "bg-rose-500",
            status === "experiment" && "bg-amber-500",
          )}
        />
      ) : null}
      {labels[status]}
    </Badge>
  )
}
