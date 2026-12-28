import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import Home from "@/app/page";
import Services from "@/app/services/page";
import Training from "@/app/training/page";
import Products from "@/app/products/page";
import Technology from "@/app/technology/page";
import Partners from "@/app/partners/page";
import Contact from "@/app/contact/page";
import Privacy from "@/app/privacy-policy/page";
import Terms from "@/app/terms-of-service/page";
import NotFound from "@/app/not-found";
import Assistant from "@/components/Assistant";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ProductView from "@/components/ProductView";
import { QuoteProvider } from "@/components/Quote";
import { product } from "@/lib/content";
import { useHash } from "./route";

const pages: Record<string, () => React.ReactNode> = { "/": Home, "/services": Services, "/training": Training, "/products": Products, "/technology": Technology, "/partners": Partners, "/contact": Contact, "/privacy-policy": Privacy, "/terms-of-service": Terms };
// Same-page links such as href="#ip" stay on their page.
addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a");
  const h = a?.getAttribute("href");
  const el = h?.startsWith("#") && !h.includes("--") && !h.includes("__") && document.getElementById(h.slice(1));
  if (el && !pages["/" + h!.slice(1)]) { e.preventDefault(); el.scrollIntoView(); }
}, true);

function App() {
  const { path, anchor } = useHash();
  useEffect(() => {
    const el = anchor && document.getElementById(anchor);
    if (el) el.scrollIntoView({ behavior: "instant" }); else scrollTo({ top: 0, behavior: "instant" });
  }, [path, anchor]);
  const p = path.startsWith("/products/") ? product(path.slice(10)) : undefined;
  const Page = pages[path] ?? NotFound;
  return <QuoteProvider><Header /><main id="main" key={path}>{p ? <ProductView p={p} /> : <Page />}</main><Footer /><Assistant /></QuoteProvider>;
}
try { const t = localStorage.getItem("ts-theme"); document.documentElement.dataset.theme = t ?? "dark"; } catch { document.documentElement.dataset.theme = "dark"; }
createRoot(document.getElementById("root")!).render(<App />);
