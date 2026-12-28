import type { Metadata } from "next";
import Go from "@/components/Go";
import PageHead from "@/components/PageHead";
import { technology } from "@/lib/content";

export const metadata: Metadata = { title: "Technology ecosystem", description: "The hardware, AI, enterprise, cloud and security platforms TattvaSilicon engineers work with." };

export default function Technology() {
  return (
    <>
      <PageHead title="Technology ecosystem" text="The platforms our engineers build with every day, from microcontrollers to the cloud." image="/images/board.jpg" alt="Circuit board with a processor, memory and power parts"><Go href="/contact?topic=service" className="btn btn-gold">Ask about your stack</Go></PageHead>
      <section className="wrap py-14 lg:py-20">
        {technology.map((t) => (
          <div key={t.name} className="grid gap-x-16 gap-y-5 border-b border-line py-10 last:border-0 lg:grid-cols-[1fr_1.6fr]">
            <div><h2 className="text-[1.6rem]">{t.name}</h2><p className="mt-2 text-soft">{t.text}</p></div>
            <ul className="flex flex-wrap content-start gap-2.5">{t.items.map((i) => <li key={i} className="rounded border border-line bg-raise px-4 py-2.5 font-display text-lg font-semibold">{i}</li>)}</ul>
          </div>
        ))}
        <p className="mt-6 max-w-[60em] text-[15px] text-soft">These are platforms we work with. Names and trademarks belong to their owners, and listing them does not mean a partnership or endorsement.</p>
      </section>
    </>
  );
}
