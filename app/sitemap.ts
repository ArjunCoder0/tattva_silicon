import type { MetadataRoute } from "next";
import { company, products } from "@/lib/content";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "services", "training", "products", "technology", "partners", "contact", ...products.map((p) => `products/${p.slug}`)].map((p) => ({ url: `${company.site}/${p}${p ? "/" : ""}` }));
}
