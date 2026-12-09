import Link from "next/link";
import { SITE } from "@config/site";
import { LogoMark } from "./Logo";

const NAV = [
  { href: "/types/", label: "タイプ一覧", short: "一覧" },
  { href: "/search/", label: "検索", short: "検索" },
  { href: "/compatibility/", label: "相性チェック", short: "相性" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-pink-100/70 bg-ivory/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2 font-bold text-pink-600">
          <LogoMark className="h-8 w-8 shrink-0" />
          <span className="truncate text-[0.9375rem] tracking-wide sm:text-lg">{SITE.name}</span>
        </Link>
        <nav aria-label="メインメニュー" className="flex shrink-0 items-center gap-0.5 text-[0.75rem] font-bold sm:gap-1 sm:text-sm">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-2 py-2 text-ink-soft transition hover:bg-pink-50 hover:text-pink-600 sm:px-3">
              <span className="sm:hidden">{n.short}</span>
              <span className="hidden sm:inline">{n.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
