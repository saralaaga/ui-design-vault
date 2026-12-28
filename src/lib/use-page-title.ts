import { useEffect } from "react"

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · UI Design Vault` : "UI Design Vault · 界面设计资产库"
  }, [title])
}
