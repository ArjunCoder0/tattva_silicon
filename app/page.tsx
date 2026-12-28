import type { ReactNode } from "react";
import ChipStage from "@/components/ChipStage";
import Go from "@/components/Go";
import News from "@/components/News";
import { audiences, company, courses, leaders, products, services, stats } from "@/lib/content";

/** One stop on the scroll. `n` is the chip pose (see STOPS in lib/chipScene.ts); `side` is where the words sit. */
function Stop({ n, side = "left", children, id }: { n: number; side?: "left" | "right" | "mid"; children: ReactNode; id?: string }) {
  const place = side === "left" ? "lg:mr-auto lg:w-[47%]" : side === "right" ? "lg:ml-auto lg:w-[47%]" : "mx-auto max-w-[760px] text-center lg:-translate-y-[24svh]";
  return (
    <section data-chip={n} id={id} className={`stop stop-${side} relative flex min-h-[125svh] items-end lg:items-center`}>
      <div className="wrap pb-16 pt-[54svh] lg:py-32"><div className={place}>{children}</div></div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <ChipStage />
      <div className="relative z-10">
        <section data-chip={0} className="stop stop-left relative flex min-h-svh flex-col justify-end">
          <div className="wrap flex flex-1 items-end pb-10 pt-[46svh] lg:items-center lg:pb-8 lg:pt-28">
            <div className="lg:w-[52%]">
              <h1 className="h-hero">Silicon, products and the engineers who build them</h1>
              <p className="lead mt-6 max-w-[33em]">TattvaSilicon designs chips, builds technology products and trains semiconductor engineers for industry and universities.</p>
              <div className="mt-8 flex flex-wrap gap-3"><Go href={company.courses} className="btn btn-gold" arrow>Explore courses</Go><Go href="/products" className="btn btn-line">See products</Go></div>
            </div>
          </div>
          <News />
        </section>

        <Stop n={1}>
          <h2 className="h-sec">What brings you here?</h2>
          <ul className="mt-7 divide-y divide-line border-y border-line">
            {audiences.map((a) => (
              <li key={a.name} className="group relative py-6">
                <h3 className="h-sub">{a.name}</h3>
                <p className="mt-1.5 max-w-[34em] text-soft">{a.text}</p>
                <Go href={a.href} arrow className="link mt-2 inline-flex min-h-11 items-center gap-2 after:absolute after:inset-0">{a.cta}</Go>
              </li>
            ))}
          </ul>
        </Stop>

        <Stop n={2} side="right" id="training">
          <h2 className="h-sec">Training is where we start</h2>
          <p className="lead mt-5">Learn from engineers who design silicon for a living. Courses run on TattvaSilicon Academy, and we bring workshops to campuses and companies.</p>
          <article className="mt-8 rounded-md bg-gold p-6 text-navy sm:p-8">
            <h3 className="text-[1.6rem]">{courses[0].name}</h3>
            <p className="mt-2.5">{courses[0].text}</p>
            <p className="mt-3 font-semibold">{courses[0].facts.join(", ")}</p>
            <Go href={courses[0].href} arrow className="btn mt-5 bg-navy text-white hover:bg-[#12306b]">View the course</Go>
          </article>
          <Go href="/training" arrow className="link mt-5 inline-flex min-h-11 items-center gap-2">All training</Go>
        </Stop>

        <Stop n={3} id="services">
          <h2 className="h-sec">Engineering, from wafer to enterprise</h2>
          <p className="lead mt-5">Eight services, one team. Start with a single block or hand us the whole project.</p>
          <ul className="mt-7 border-t border-line">
            {services.map((s) => (
              <li key={s.id} className="border-b border-line"><Go href={`/services#${s.id}`} className="group flex min-h-14 items-center justify-between gap-4 py-2.5 font-display text-lg font-semibold leading-snug hover:text-sky" arrow>{s.name}</Go></li>
            ))}
          </ul>
        </Stop>

        <Stop n={4} side="right" id="products">
          <h2 className="h-sec">Products you can put to work</h2>
          <p className="lead mt-5">Chip IP to license, devices built to order and software that is ready to set up.</p>
          <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {["ai-accelerator-ip", "humanoid-robotics-platform", "menuza", "autowin-erp", "flowpro", "iot-automation-devices"].map((s) => products.find((p) => p.slug === s)!).map((p) => (
              <div key={p.slug} className="relative border-t border-line pt-4"><h3 className="h-sub"><Go href={`/products/${p.slug}`} className="after:absolute after:inset-0 hover:text-sky">{p.name}</Go></h3><p className="mt-1.5 text-soft">{p.short}</p></div>
            ))}
          </div>
          <Go href="/products" className="btn btn-blue mt-9" arrow>All products</Go>
        </Stop>

        <Stop n={5} id="company">
          <h2 className="h-sec">Run by people from the industry</h2>
          <p className="lead mt-5">Tattva is Sanskrit for the fundamental essence. We believe good hardware starts with getting the fundamentals right, and so does good teaching.</p>
          <dl className="mt-9 grid gap-6 sm:grid-cols-3">{stats.map((s) => <div key={s.value} className="flex flex-col-reverse justify-end"><dt className="mt-2 leading-snug text-soft">{s.label}</dt><dd className="font-display text-5xl font-bold tracking-tight">{s.value}</dd></div>)}</dl>
          <ul className="mt-10 border-t border-line">{leaders.map((l) => <li key={l.name} className="grid gap-x-6 border-b border-line py-3.5 sm:grid-cols-[1fr_1.15fr]"><div className="leading-snug"><strong className="block">{l.name}</strong><span className="text-soft">{l.role}</span></div><p className="leading-snug text-soft max-sm:mt-1">{l.text}</p></li>)}</ul>
        </Stop>

        <Stop n={6} side="mid">
          <h2 className="h-page">What do you want to build?</h2>
          <p className="lead mt-5">Send us a few lines about your project, your campus or your team.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3"><Go href="/contact" className="btn btn-gold">Contact us</Go><Go href={company.courses} className="btn btn-line" arrow>Explore courses</Go></div>
        </Stop>
      </div>
    </>
  );
}
