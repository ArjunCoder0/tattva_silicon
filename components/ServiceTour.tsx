"use client";
import Go from "@/components/Go";
import { services } from "@/lib/content";
import ScrollStage from "./ScrollStage";

const load = () => import("@/lib/scenes/services").then((m) => m.makeServices);
const topic = (id: string) => (id === "placement" ? "placement" : "service");

/** The Services page: every service has its own live scene, which changes as you read. */
export default function ServiceTour() {
  return (
    <ScrollStage load={load} value={(at) => services[Math.max(0, Math.round(at) - 1)].id} label="Live 3D scene of the service you are reading about" className="wrap !pr-0 max-lg:!px-0">
      <section data-step={0} className="flex min-h-[56svh] flex-col justify-center py-12 max-lg:px-5 lg:min-h-svh lg:pb-16 lg:pt-32">
        <h1 className="h-page">One engineering team, from silicon to software</h1>
        <p className="lead mt-6 max-w-[34em]">We help companies design hardware, automate work and modernise the systems they run on.</p>
        <div className="mt-8"><Go href="/contact?topic=service" className="btn btn-gold">Discuss a project</Go></div>
        <nav aria-label="Services on this page" className="mt-10 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
          {services.map((s) => <a key={s.id} href={`#${s.id}`} className="flex min-h-12 items-center border-b border-line py-2 font-semibold leading-snug hover:text-sky">{s.name}</a>)}
        </nav>
      </section>
      {services.map((s, i) => (
        <section key={s.id} id={s.id} data-step={i + 1} className="flex min-h-[62svh] scroll-mt-[44svh] flex-col justify-center border-t border-line py-14 max-lg:px-5 lg:min-h-[96svh] lg:scroll-mt-0 lg:py-28">
          <h2 className="h-sec">{s.name}</h2>
          <p className="lead mt-4 max-w-[34em]">{s.text}</p>
          <ul className="mt-7 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">{s.items.map((x) => <li key={x} className="border-b border-line py-3 font-medium">{x}</li>)}</ul>
          <Go href={s.id === "semiconductor-training" ? "/training" : `/contact?topic=${topic(s.id)}`} arrow className="link mt-6 inline-flex min-h-11 items-center gap-2 self-start">{s.id === "semiconductor-training" ? "See our training" : s.id === "placement" ? "Talk to us about placement" : "Ask about this service"}</Go>
        </section>
      ))}
    </ScrollStage>
  );
}
