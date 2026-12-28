import type { Metadata } from "next";
import Go from "@/components/Go";
import PageHead from "@/components/PageHead";
import { asset } from "@/lib/asset";
import { services } from "@/lib/content";

export const metadata: Metadata = { title: "Services", description: "Custom silicon, robotics and IoT, agentic AI, ERP, cloud, cybersecurity, semiconductor training and placement." };
const topicFor = (id: string) => (id === "semiconductor-training" ? "training" : id === "placement" ? "placement" : "service");

export default function Services() {
  return (
    <>
      <PageHead title="One engineering team, from silicon to software" text="We help companies design hardware, automate work and modernise the systems they run on." image="/images/silicon.jpg" alt="A silicon die beside a patterned wafer" position="30% 50%"><Go href="/contact?topic=service" className="btn btn-gold">Discuss a project</Go></PageHead>
      <nav aria-label="Services on this page" className="border-b border-line bg-raise"><div className="wrap grid gap-x-10 py-6 sm:grid-cols-2 lg:grid-cols-4">{services.map((s) => <a key={s.id} href={`#${s.id}`} className="flex min-h-12 items-center py-2 font-semibold leading-snug hover:text-sky">{s.name}</a>)}</div></nav>
      {services.map((s) => (
        <section key={s.id} id={s.id} className="border-b border-line">
          <div className={`wrap grid gap-x-16 gap-y-8 py-16 lg:py-20 ${s.image && s.id !== "custom-silicon" ? "lg:grid-cols-2 lg:items-center" : "lg:grid-cols-[1.1fr_1fr]"}`}>
            {s.image && s.id !== "custom-silicon" && <img src={asset(s.image)} alt={s.imageAlt} loading="lazy" className="aspect-[4/3] w-full rounded-md object-cover" />}
            <div>
              <h2 className="h-sec">{s.name}</h2>
              <p className="lead mt-4 max-w-[34em]">{s.text}</p>
              {s.image && s.id !== "custom-silicon" && <Items items={s.items} />}
              <Go href={s.id === "semiconductor-training" ? "/training" : `/contact?topic=${topicFor(s.id)}`} arrow className="link mt-6 inline-flex min-h-11 items-center gap-2">{s.id === "semiconductor-training" ? "See our training" : s.id === "placement" ? "Talk to us about placement" : "Ask about this service"}</Go>
            </div>
            {!(s.image && s.id !== "custom-silicon") && <Items items={s.items} flat />}
          </div>
        </section>
      ))}
    </>
  );
}
const Items = ({ items, flat }: { items: string[]; flat?: boolean }) => <ul className={`border-t border-line ${flat ? "" : "mt-7"}`}>{items.map((i) => <li key={i} className="border-b border-line py-3 font-medium">{i}</li>)}</ul>;
