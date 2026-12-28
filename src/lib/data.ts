import vaultJson from "@/data/vault.json"

export type EntryStatus = "accepted" | "rejected" | "experiment"

export interface Section {
  id: string
  title: string
  markdown: string
  html: string
}

export interface EntryFile {
  path: string
  label: string
  kind: string
  url: string
}

export interface EntrySource {
  repo?: string
  branch?: string
  commit?: string
  paths?: string[]
  prs?: number[]
  issues?: number[]
}

export interface VaultEntry {
  id: string
  title: string
  subtitle: string
  status: EntryStatus
  statusLabel: string
  statusNote: string
  summary: string
  tags: string[]
  date: string
  order: number
  verdict?: string | null
  rejectionReason?: string | null
  rejectedAt?: string | null
  evidenceGap?: string | null
  pending?: string | null
  source: EntrySource
  sourceUrls: string[]
  tokenSlug?: string | null
  demoUrl?: string | null
  screenshotUrl?: string | null
  files: EntryFile[]
  notes: string
  sections: Section[]
}

export interface VaultToken {
  name: string
  slug: string
  description?: string
  source?: string
  tokens: Record<string, unknown>
  notes?: string[]
  file: string
}

export interface VaultReference {
  file: string
  title: string
  excerpt: string
  html: string
  url: string
}

export interface Vault {
  generatedAt: string
  entries: VaultEntry[]
  tokens: VaultToken[]
  references: VaultReference[]
}

export const vault = vaultJson as Vault

export const statusOrder: EntryStatus[] = ["accepted", "rejected", "experiment"]

export function statusCounts(entries: VaultEntry[]) {
  return {
    all: entries.length,
    accepted: entries.filter((entry) => entry.status === "accepted").length,
    rejected: entries.filter((entry) => entry.status === "rejected").length,
    experiment: entries.filter((entry) => entry.status === "experiment").length,
  }
}

export function allTags(entries: VaultEntry[]) {
  return Array.from(new Set(entries.flatMap((entry) => entry.tags))).sort((a, b) =>
    a.localeCompare(b, "zh-Hans-CN"),
  )
}

export function entryHref(entry: VaultEntry) {
  return `/entries/${entry.id}/`
}

export function referenceId(file: string) {
  return file.replace(/\.md$/, "")
}
