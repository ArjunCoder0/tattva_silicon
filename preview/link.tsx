import type { AnchorHTMLAttributes } from "react";
import { toHash } from "./route";
export default function Link({ href, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...p} href={toHash(href)} />;
}
