import type { Metadata } from "next";
import Backdrop from "@/components/Backdrop";
import Go from "@/components/Go";
import TechMap from "@/components/TechMap";

export const metadata: Metadata = { title: "Technology ecosystem", description: "The hardware, AI, enterprise, cloud and security platforms TattvaSilicon engineers work with." };

export default function Technology() {
  return (
    <>
      <section className="relative overflow-hidden"><Backdrop at="50% 58%" /><div className="wrap relative pb-20 pt-28 lg:pb-24 lg:pt-32">
        <div className="max-w-[720px]"><h1 className="h-page">Technology ecosystem</h1><p className="lead mt-4">The platforms our engineers build with every day, from microcontrollers to the cloud. Choose an area to see its connections.</p></div>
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
