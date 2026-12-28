import { useSyncExternalStore } from "react";
// "/contact?topic=quote" <-> "contact--quote", "/products#ip" <-> "products__ip", "/products/menuza" <-> "products-menuza"
export const toHash = (href: string) => {
  const u = new URL(href, "https://x.y");
  const page = u.pathname.replace(/^\/|\/$/g, "").replace("/", "-") || "home";
  const topic = u.searchParams.get("topic");
  return "#" + page + (topic ? "--" + topic : "") + (u.hash ? "__" + u.hash.slice(1) : "");
};
export const parse = () => {
  const [rest, anchor] = location.hash.slice(1).split("__");
  const [page, topic] = rest.split("--");
  const path = !page || page === "home" ? "/" : page.startsWith("products-") ? "/products/" + page.slice(9) : "/" + page;
  return { path, topic, anchor };
};
const sub = (f: () => void) => { addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); };
export const useHash = () => { useSyncExternalStore(sub, () => location.hash); return parse(); };
