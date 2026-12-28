import type { Metadata } from "next";
import Go from "@/components/Go";
import PageHead from "@/components/PageHead";
import ProductVisual from "@/components/ProductVisual";
import { QuoteButton } from "@/components/Quote";
import { productGroups, products } from "@/lib/content";

export const metadata: Metadata = { title: "Products", description: "Semiconductor IP, robotics and IoT devices, and software platforms from TattvaSilicon. Request a quote." };

export default function Products() {
  return (
    <>
      <PageHead title="Chip IP, machines and software" text="Add what you need to your quote list and send it to us. We reply with a price and next steps." image="/images/humanoid.jpg" alt="A humanoid robot's upper body on a workbench" position="50% 20%">{productGroups.map((g) => <a key={g.id} href={`#${g.id}`} className="btn btn-line !border-white/45 text-white">{g.id === "ip" ? "Semiconductor IP" : g.id === "devices" ? "Devices" : "Software"}</a>)}</PageHead>
      {productGroups.map((g, gi) => {
        const list = products.filter((p) => p.group === g.id);
        return (
          <section key={g.id} id={g.id} className={gi % 2 ? "border-y border-line bg-raise" : ""}>
            <div className="wrap py-20 lg:py-24">
              <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2 lg:items-end"><h2 className="h-sec">{g.name}</h2><p className="lead">{g.text}</p></div>
              <div className={`mt-11 grid gap-x-7 gap-y-12 sm:grid-cols-2 ${g.id === "ip" ? "xl:grid-cols-4" : g.id === "software" ? "xl:grid-cols-3" : ""}`}>
                {list.map((p) => (
                  <article key={p.slug} className={`flex flex-col ${p.slug === "autowin-erp" || p.slug === "voyageverse" ? "xl:col-span-2" : ""}`}>
                    <ProductVisual p={p} className={g.id === "ip" ? "aspect-square max-xl:aspect-[4/3]" : g.id === "devices" ? "aspect-[16/10]" : "h-[300px]"} />
                    <h3 className="mt-5 text-[1.4rem]"><Go href={`/products/${p.slug}`} className="hover:text-sky">{p.name}</Go></h3>
                    <p className="mb-5 mt-1.5 text-soft">{p.short}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2"><QuoteButton slug={p.slug} /><Go href={`/products/${p.slug}`} className="link py-2">Details</Go></div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
