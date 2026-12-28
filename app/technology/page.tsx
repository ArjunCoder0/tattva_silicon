import type { Metadata } from "next";
import Go from "@/components/Go";
import TechMap from "@/components/TechMap";

export const metadata: Metadata = { title: "Technology ecosystem", description: "The hardware, AI, enterprise, cloud and security platforms TattvaSilicon engineers work with." };

export default function Technology() {
  return (
    <section className="wrap pb-20 pt-28 lg:pb-24 lg:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
        <div className="max-w-[720px]"><h1 className="h-page">Technology ecosystem</h1><p className="lead mt-4">The platforms our engineers build with every day, from microcontrollers to the cloud. Choose an area to see its connections.</p></div>
        <Go href="/contact?topic=service" className="btn btn-gold">Ask about your stack</Go>
      </div>
      <TechMap />
      <p className="mt-12 max-w-[60em] text-[15px] text-soft">These are platforms we work with. Names and trademarks belong to their owners, and listing them does not mean a partnership or endorsement.</p>
    </section>
  );
}
