import type { Metadata } from "next";
import Backdrop from "@/components/Backdrop";
import ChipExplorer from "@/components/ChipExplorer";
import DeviceView from "@/components/DeviceView";
import Go from "@/components/Go";
import ProductVisual from "@/components/ProductVisual";
import SoftwareDemo from "@/components/SoftwareDemo";
import { QuoteButton } from "@/components/Quote";
import { productGroups, products } from "@/lib/content";

export const metadata: Metadata = { title: "Products", description: "Semiconductor IP, robotics and IoT devices, and software platforms from TattvaSilicon. Request a quote." };

export default function Products() {
  return (
    <>
      <ChipExplorer />
      <nav aria-label="Product groups" className="relative border-t border-line bg-raise"><div className="wrap flex flex-wrap gap-x-10">{productGroups.map((g) => <a key={g.id} href={`#${g.id}`} className="flex min-h-14 items-center font-semibold hover:text-sky">{g.name}</a>)}</div></nav>
      {productGroups.map((g, gi) => {
        const list = products.filter((p) => p.group === g.id);
        return (
          <section key={g.id} id={g.id} data-theme={gi % 2 ? undefined : "light"} className={gi % 2 ? "relative overflow-hidden" : "band"}>
            {gi % 2 === 1 && <Backdrop at="50% 55%" />}
            <div className="wrap relative py-20 lg:py-24">
              <div className="grid gap-x-16 gap-y-4 lg:grid-cols-2 lg:items-end"><h2 className="h-sec">{g.name}</h2><p className="lead">{g.text}</p></div>
              <div className={`mt-11 grid gap-x-7 gap-y-12 ${g.id === "ip" ? "sm:grid-cols-2 xl:grid-cols-4" : "lg:grid-cols-2"}`}>
                {list.map((p) => (
                  <article key={p.slug} className={`flex min-w-0 flex-col ${p.slug === "voyageverse" ? "lg:col-span-2 lg:mx-auto lg:w-1/2" : ""}`}>
                    {g.id === "software" ? <SoftwareDemo slug={p.slug} name={p.name} /> : g.id === "devices" ? <DeviceView slug={p.slug} className="h-[520px] lg:h-[580px]" /> : <Go href={`/products/${p.slug}`}><ProductVisual p={p} className="aspect-square transition-transform duration-300 hover:scale-[1.02] max-xl:aspect-[4/3]" /></Go>}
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
