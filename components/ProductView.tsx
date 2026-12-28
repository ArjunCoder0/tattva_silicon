import Backdrop from "./Backdrop";
import Go from "./Go";
import ProductFigure from "./ProductFigure";
import { QuoteButton } from "./Quote";
import { productGroups, products, type Product } from "@/lib/content";

export default function ProductView({ p }: { p: Product }) {
  const more = products.filter((x) => x.group === p.group && x.slug !== p.slug).slice(0, 3);
  const g = productGroups.find((x) => x.id === p.group)!;
  return (
    <>
    <section className="relative overflow-hidden"><Backdrop at="74% 55%" /><div className="wrap relative pb-16 pt-32 lg:pb-20 lg:pt-36">
      <Go href={`/products#${g.id}`} className="link inline-block py-2">{g.name}</Go>
      <div className="mt-4 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <h1 className="h-page">{p.name}</h1>
          <p className="lead mt-5">{p.text}</p>
          <p className="mt-5"><strong>Made for</strong> <span className="text-soft">{/^[A-Z][a-z]/.test(p.for) && !p.for.startsWith("SoC") ? p.for[0].toLowerCase() + p.for.slice(1) : p.for}</span></p>
          <div className="mt-8 flex flex-wrap gap-3"><QuoteButton slug={p.slug} /><Go href="/contact?topic=quote" className="btn btn-gold">Request a quote</Go></div>
        </div>
        <div className="min-w-0"><ProductFigure p={p} /></div>
      </div>
      </div></section>
      <section data-theme="light" className="band"><div className="wrap py-16 lg:py-20">
      <h2 className="h-sec">What you get</h2>
      <ul className="mt-6 grid gap-x-10 border-t border-line sm:grid-cols-2">{p.features.map((f) => <li key={f} className="border-b border-line py-4 font-display text-lg font-semibold">{f}</li>)}</ul>
      {p.group === "ip" && <><h2 className="h-sec mt-20">Licensing</h2><dl className="mt-6 grid gap-8 md:grid-cols-3">{[["Evaluation", "Full IP package and integration support for 90 days, to prove it in your design."], ["Development", "Rights for active product development, with FPGA prototyping, simulation models and design support."], ["Production", "Volume production with royalty terms that suit your business, plus warranty support and updates."]].map(([t, d]) => <div key={t} className="border-t-2 border-sky pt-4"><dt className="h-sub font-display font-semibold">{t}</dt><dd className="mt-1.5 text-soft">{d}</dd></div>)}</dl></>}
      <h2 className="h-sec mt-20">Related products</h2>
      <ul className="mt-6 grid gap-6 md:grid-cols-3">{more.map((x) => <li key={x.slug} className="relative border-t border-line pt-4"><Go href={`/products/${x.slug}`} className="h-sub block font-display font-semibold after:absolute after:inset-0 hover:text-sky">{x.name}</Go><p className="mt-1.5 text-soft">{x.short}</p></li>)}</ul>
      </div></section>
    </>
  );
}
