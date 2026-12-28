import { Link, useLocation } from "react-router-dom"
import { ArrowUpRight, Github, Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "案例", match: (path: string) => path === "/" || path.startsWith("/entries") },
  { href: "/components/", label: "组件", match: (path: string) => path.startsWith("/components") },
  { href: "/references/", label: "参考", match: (path: string) => path.startsWith("/references") },
  { href: "/tokens/", label: "Tokens", match: (path: string) => path.startsWith("/tokens") },
  { href: "/#method", label: "方法", match: () => false },
]

export function SiteHeader() {
  const { pathname } = useLocation()

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-3 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <span className="bg-primary text-primary-foreground grid size-9 place-items-center rounded-lg shadow-sm">
            <span aria-hidden="true" className="grid grid-cols-2 gap-0.5">
              <span className="block size-2.5 rounded-[2px] bg-current" />
              <span className="block size-2.5 rounded-[2px] bg-current/40" />
              <span className="block size-2.5 rounded-[2px] bg-current/40" />
              <span className="block size-2.5 rounded-[2px] bg-current" />
            </span>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight">UI Design Vault</span>
            <span className="text-muted-foreground text-xs">界面设计资产库</span>
          </span>
        </Link>

        <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = link.match(pathname)
            return (
              <Link
                key={link.href}
                to={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
            <a
              href="https://github.com/saralaaga/ui-design-vault"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="在 GitHub 查看仓库"
            >
              <Github />
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <a href="https://ui.shadcn.com" target="_blank" rel="noopener noreferrer">
              shadcn/ui
              <ArrowUpRight />
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="打开导航">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <SheetHeader className="border-b">
                <SheetTitle>UI Design Vault</SheetTitle>
                <SheetDescription>界面设计资产库</SheetDescription>
              </SheetHeader>
              <nav aria-label="移动端导航" className="flex flex-col gap-1 px-3">
                {links.map((link) => {
                  const active = link.match(pathname)
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        to={link.href}
                        className={cn(
                          "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-secondary text-secondary-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                        )}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  )
                })}
              </nav>
              <div className="mt-auto flex flex-col gap-2 border-t p-4">
                <Button variant="outline" asChild>
                  <a
                    href="https://github.com/saralaaga/ui-design-vault"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github />
                    GitHub 仓库
                  </a>
                </Button>
                <p className="text-muted-foreground text-xs">
                  React · Vite · Tailwind CSS · shadcn/ui
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
