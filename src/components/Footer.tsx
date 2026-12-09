import Link from "next/link";
import { SITE } from "@config/site";
import { LogoMark } from "./Logo";

const LINKS = [
  { href: "/column/", label: "恋愛コラム" },
  { href: "/about/", label: "サイトについて" },
  { href: "/method/", label: "分析方法について" },
  { href: "/terms/", label: "利用上の注意" },
  { href: "/privacy/", label: "プライバシーポリシー" },
  { href: "/contact/", label: "お問い合わせ" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-pink-100 bg-white/70">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex items-center gap-2 font-bold text-pink-600">
          <LogoMark className="h-7 w-7" />
          {SITE.name}
        </div>
        <nav aria-label="フッターメニュー" className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:flex sm:flex-wrap sm:gap-6">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-ink-soft hover:text-pink-600">
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 text-xs leading-relaxed text-ink-soft">{SITE.unofficialNotice}</p>
        <p className="mt-2 text-xs leading-relaxed text-ink-soft">{SITE.disclaimer}</p>
        <p className="mt-6 text-xs text-ink-soft">© {SITE.name}</p>
      </div>
    </footer>
  );
}
