import type { Metadata } from "next";
import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";
import WorldMap from "@/components/WorldMap";
import { company, locations } from "@/lib/content";

export const metadata: Metadata = { title: "Contact us", description: "Ask for a quote, plan training or start a project with TattvaSilicon. Headquarters in Airoli, Navi Mumbai." };

export default function Contact() {
  return (
    <>
      <div className="wrap grid gap-x-20 gap-y-12 pb-20 pt-32 lg:grid-cols-[1fr_1.25fr] lg:pb-24 lg:pt-44">
        <div>
          <h1 className="h-page">Contact us</h1>
          <p className="lead mt-5">Tell us what you need and we will put you in touch with the right engineer.</p>
          <h2 className="h-sub mt-10">Email</h2><a href={`mailto:${company.email}`} className="link mt-1 inline-block py-1 text-lg">{company.email}</a>
          <h2 className="h-sub mt-7">Headquarters</h2><address className="mt-2 not-italic text-soft">{company.legal}{company.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
          <a className="link mt-2 inline-block py-1" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Plot+No+20+Sector+17+Airoli+Navi+Mumbai+400708">Open in Google Maps</a>
        </div>
        <div className="rounded-md border border-line bg-raise p-6 sm:p-9"><Suspense><ContactForm /></Suspense></div>
      </div>
      <section id="locations" className="border-t border-line">
        <div className="wrap py-20 lg:py-24">
          <h2 className="h-sec">Based in India, working worldwide</h2>
          <div className="mt-10"><WorldMap /></div>
          <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">{locations.map((l) => <li key={l.city} className={`border-t-2 py-5 ${l.hq ? "border-gold" : "border-line"}`}><h3 className="h-sub">{l.city}</h3><p className="text-soft">{l.country}</p><p className="mt-1.5 leading-snug">{l.role}</p></li>)}</ul>
        </div>
      </section>
    </>
  );
}
