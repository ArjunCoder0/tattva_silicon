import { useHash } from "./route";
export const usePathname = () => useHash().path;
export const useSearchParams = () => { const t = useHash().topic; return new URLSearchParams(t ? { topic: t } : {}); };
export const notFound = () => { throw new Error("not found"); };
