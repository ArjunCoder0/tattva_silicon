"use client";
import Go from "@/components/Go";
import { asset } from "@/lib/asset";
import { services } from "@/lib/content";
import Backdrop from "./Backdrop";
import ScrollStage, { HALF } from "./ScrollStage";

const load = () => import("@/lib/scenes/services").then((m) => m.makeServices);
const topic = (id: string) => (id === "placement" ? "placement" : "service");
// The page opens on the robot arm placing a chip; after that each service has its own scene
const scene = (at: number) => (at < 0.5 ? "robotics-iot" : services[Math.round(at) - 1].id);

/** Phones: the dark box above each service. Its still picture shows until the live scene arrives, and stays if 3D is not available. */
const Slot = ({ id, top }: { id: string; top?: boolean }) => (
  <div data-slot data-theme="dark" className={`group relative overflow-hidden bg-bg lg:hidden ${top ? "h-[calc(min(72vw,420px)+70px)] pt-[70px]" : "h-[min(72vw,420px)]"}`}>
    <Backdrop at="50% 55%" />
    <img src={asset(`/images/scenes/${id}.webp`)} alt="" loading={top ? "eager" : "lazy"} className="relative size-full object-contain transition-opacity duration-300 group-data-live:opacity-0" />
  </div>
);

/** The Services page: every service has its own live scene. */
export default function ServiceTour() {
  return (
    <ScrollStage load={load} value={scene} phone="slots" label="Live 3D scene of the service you are reading about">
      <section data-step={0}>
        <Slot id="robotics-iot" top />
        <div className={`flex flex-col justify-center pb-12 pt-8 lg:min-h-svh lg:pb-14 lg:pt-28 ${HALF}`}>
          <h1 className="h-page">One engineering team, from silicon to software</h1>
          <p className="lead mt-5 max-w-[34em]">We help companies design hardware, automate work and modernise the systems they run on.</p>
          <div className="mt-7"><Go href="/contact?topic=service" className="btn btn-gold">Discuss a project</Go></div>
          <nav aria-label="Services on this page" className="mt-8 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
            {services.map((s) => <a key={s.id} href={`#${s.id}`} className="flex min-h-12 items-center border-b border-line py-2 font-semibold leading-snug hover:text-sky">{s.name}</a>)}
          </nav>
        </div>
      </section>
      <div data-theme="light" className="band">
        {services.map((s, i) => (
          <section key={s.id} id={s.id} data-step={i + 1} className="scroll-mt-0 border-line max-lg:scroll-mt-[-20px] lg:border-b lg:last:border-0">
            <Slot id={s.id} />
            <div className={`flex flex-col justify-center pb-12 pt-8 lg:min-h-[max(78svh,560px)] lg:py-20 ${HALF}`}>
              <h2 className="h-sec">{s.name}</h2>
              <p className="lead mt-4 max-w-[34em]">{s.text}</p>
              <ul className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">{s.items.map((x) => <li key={x} className="border-b border-line py-3 font-medium">{x}</li>)}</ul>
              <Go href={s.id === "semiconductor-training" ? "/training" : `/contact?topic=${topic(s.id)}`} arrow className="link mt-5 inline-flex min-h-11 items-center gap-2 self-start">{s.id === "semiconductor-training" ? "See our training" : s.id === "placement" ? "Talk to us about placement" : "Ask about this service"}</Go>
            </div>
          </section>
        ))}
      </div>
    </ScrollStage>
  );
}
