import type { Metadata } from "next";
import Backdrop from "@/components/Backdrop";
import Go from "@/components/Go";
import TechFilm from "@/components/TechFilm";
import TechMap from "@/components/TechMap";

export const metadata: Metadata = { title: "Technology ecosystem", description: "The hardware, AI, enterprise, cloud and security platforms TattvaSilicon engineers work with." };

export default function Technology() {
  return (
    <>
      <TechFilm />
      <section id="map" className="relative scroll-mt-0 overflow-hidden border-t border-line"><Backdrop at="50% 58%" /><div className="wrap relative pb-20 pt-24 lg:pb-24">
        <div className="max-w-[720px]"><h2 className="h-sec">The full map</h2><p className="lead mt-3">Choose an area to see its connections.</p></div>
        <TechMap />
      </div></section>
      <section data-theme="light" className="band"><div className="wrap grid items-center gap-x-16 gap-y-6 py-14 lg:grid-cols-[1fr_auto] lg:py-16">
        <div><h2 className="h-sec">Already have a platform in place?</h2><p className="lead mt-3 max-w-[40em]">Tell us what you run today and we will build on it.</p></div>
        <Go href="/contact?topic=service" className="btn btn-blue w-fit">Ask about your stack</Go>
        <p className="border-t border-line pt-5 lg:col-span-2 text-[15px] text-soft">These are platforms we work with. Names and trademarks belong to their owners, and listing them does not mean a partnership or endorsement.</p>
      </div></section>
    </>
  );
}
