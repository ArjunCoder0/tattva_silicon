import type { Metadata } from "next";
import PartnerWafer from "@/components/PartnerWafer";

export const metadata: Metadata = { title: "Partners", description: "Work with TattvaSilicon as a foundry, university, technology company or vendor." };

export default function Partners() {
  return (
    <>
      <PartnerWafer />
      <section className="border-t border-line bg-raise"><div className="wrap grid items-end gap-x-16 gap-y-4 py-16 lg:grid-cols-2 lg:py-20"><h2 className="h-sec">Working with BiCMOS Circuits Fab</h2><p className="lead">We are working with BiCMOS Circuits Fab in Santa Clara, California. If you run a fab or a design house, we would like to hear from you too.</p></div></section>
    </>
  );
}
