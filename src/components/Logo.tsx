export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#ffe3ec" />
      <path d="M20 30 C7 22 9 11 16 11 C18.5 11 20 13 20 13 C20 13 21.5 11 24 11 C31 11 33 22 20 30Z" fill="#f784a9" />
      <circle cx="15.5" cy="18" r="1.6" fill="#fff" />
      <path d="M27 9 l1 2.2 2.2 1 -2.2 1 -1 2.2 -1 -2.2 -2.2 -1 2.2 -1Z" fill="#b69cf0" />
    </svg>
  );
}
