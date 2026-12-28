import Link from "next/link";
import type { ReactNode } from "react";

export const Arrow = ({ out }: { out?: boolean }) => (
  <svg viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d={out ? "M4.5 11.5 11.5 4.5M5.5 4.5h6v6" : "M2.5 8h11M9 3.5 13.5 8 9 12.5"} />
  </svg>
);

/** One link for inside and outside pages. */
export default function Go({ href, className, children, arrow, onClick }: { href: string; className?: string; children: ReactNode; arrow?: boolean; onClick?: () => void }) {
  const out = /^https?:/.test(href);
  const inner = <>{children}{arrow && <Arrow out={out} />}</>;
  return out ? (
    <a href={href} target="_blank" rel="noopener" className={className} onClick={onClick}>{inner}</a>
  ) : (
    <Link href={href} className={className} onClick={onClick}>{inner}</Link>
  );
}
