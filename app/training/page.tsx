import type { Metadata } from "next";
import AdderLab from "@/components/AdderLab";
import Go from "@/components/Go";
import JourneyTour from "@/components/JourneyTour";
import LiveHead from "@/components/LiveHead";
import { company, courses, learningPaths } from "@/lib/content";

export const metadata: Metadata = { title: "Semiconductor training", description: "Semiconductor and VLSI courses on TattvaSilicon Academy, plus workshops for universities and engineering teams." };

export default function Training() {
  return (
    <>
      <LiveHead title="Learn to design chips from people who do" text="Practising engineers teach every step, from your first logic gate to a finished layout." visual={<AdderLab />}>
        <div className="mt-8 flex flex-wrap gap-3"><Go href={company.courses} className="btn btn-gold" arrow>Explore courses</Go><Go href="/contact?topic=training" className="btn btn-line">Train a team or campus</Go></div>
      </LiveHead>

      <section data-theme="light" className="band"><div className="wrap py-20 lg:py-24">
        <h2 className="h-sec">On the Academy now</h2>
        <div className="mt-9 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          {courses.map((c) => (
            <article key={c.name} className={`flex flex-col items-start rounded-md p-7 sm:p-9 ${c.main ? "bg-gold text-navy" : "border border-line bg-raise"}`}>
              <h3 className={c.main ? "h-sec" : "text-[1.6rem]"}>{c.name}</h3>
              <p className={`mt-3 max-w-[36em] ${c.main ? "text-lg" : "text-soft"}`}>{c.text}</p>
              <ul className="mb-7 mt-5 flex flex-wrap gap-x-7 gap-y-1 font-semibold">{c.facts.map((f) => <li key={f}>{f}</li>)}</ul>
              <Go href={c.href} arrow className={`btn mt-auto ${c.main ? "bg-navy text-white hover:bg-[#12306b]" : "btn-line"}`}>{c.main ? "View the course" : "Try the lesson"}</Go>
            </article>
          ))}
        </div>
        <p className="mt-5 text-soft">You enrol, pay and learn on <Go href={company.academy} className="link">edu.tattvasilicon.com</Go>.</p>
      </div></section>

      <JourneyTour />

      <section data-theme="light" className="band"><div className="wrap grid gap-x-16 gap-y-10 py-20 lg:grid-cols-[1fr_1.35fr] lg:py-24">
        <div><h2 className="h-sec">Four paths into the industry</h2><p className="lead mt-4">Choose by the work you want to do. The Academy has a short skills check if you are not sure where to begin.</p><Go href="https://edu.tattvasilicon.com/#ts-check" arrow className="link mt-4 inline-flex min-h-11 items-center gap-2">Check your skills</Go></div>
        <dl className="border-t border-line">{learningPaths.map((p) => <div key={p.name} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[1fr_1.7fr]"><dt className="h-sub font-display font-semibold">{p.name}</dt><dd className="text-soft">{p.text}</dd></div>)}</dl>
      </div></section>

      <section id="universities" className="bg-[#0b3fae] text-white">
        <div className="wrap grid gap-x-16 gap-y-12 py-20 lg:grid-cols-2 lg:py-24">
          {[["For universities", "Give your students an industry course alongside their degree.", ["Courses planned around your syllabus", "Workshops on campus or online", "Your students on our Academy platform"]], ["For engineering teams", "Bring new joiners up to speed, or move a team into chip design.", ["Built around your tools and projects", "Skills assessment before and after", "One-to-one mentoring"]]].map(([t, p, l]) => (
            <div key={t as string}><h2 className="h-sec">{t}</h2><p className="mt-4 text-lg text-[#d5e2ff]">{p}</p><ul className="mt-6 border-t border-white/30">{(l as string[]).map((x) => <li key={x} className="border-b border-white/30 py-3 font-medium">{x}</li>)}</ul></div>
          ))}
          <Go href="/contact?topic=training" className="btn btn-gold w-fit">Plan a programme</Go>
        </div>
      </section>
    </>
  );
}
