import type { Metadata } from "next";
import Go from "@/components/Go";
import PageHead from "@/components/PageHead";
import { partnerTypes } from "@/lib/content";

export const metadata: Metadata = { title: "Partners", description: "Work with TattvaSilicon as a foundry, university, technology company or vendor." };

export default function Partners() {
  return (
    <>
      <PageHead title="Build the next chip, course or product with us" text="We work alongside foundries, universities and technology companies, and we are open to more." image="/images/wafer.jpg" alt="A silicon wafer covered in patterned dies"><Go href="/contact?topic=partner" className="btn btn-gold">Become a partner</Go></PageHead>
      <section className="wrap py-20 lg:py-24">
        <h2 className="h-sec">Ways to work together</h2>
        <div className="mt-9 grid gap-x-16 md:grid-cols-2">{partnerTypes.map((p) => <div key={p.name} className="border-t border-line py-8"><h3 className="text-[1.5rem]">{p.name}</h3><p className="mt-2 max-w-[34em] text-soft">{p.text}</p><Go href={`/contact?topic=${p.name.startsWith("Vendors") ? "vendor" : p.name.startsWith("Univ") ? "training" : "partner"}`} arrow className="link mt-3 inline-flex min-h-11 items-center gap-2">{p.cta}</Go></div>)}</div>
      </section>
      <section className="border-t border-line bg-raise"><div className="wrap grid items-end gap-x-16 gap-y-4 py-16 lg:grid-cols-2 lg:py-20"><h2 className="h-sec">Working with BiCMOS Circuits Fab</h2><p className="lead">We are working with BiCMOS Circuits Fab in Santa Clara, California. If you run a fab or a design house, we would like to hear from you too.</p></div></section>
    </>
  );
}
