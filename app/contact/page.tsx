import type { Metadata } from "next";
import { Suspense } from "react";
import ContactForm from "@/components/ContactForm";
import OfficeEarth from "@/components/OfficeEarth";
import { company } from "@/lib/content";

export const metadata: Metadata = { title: "Contact us", description: "Ask for a quote, plan training or start a project with TattvaSilicon. Headquarters in Airoli, Navi Mumbai." };

export default function Contact() {
  return (
    <>
      <section data-theme="light" className="band"><div className="wrap grid gap-x-20 gap-y-12 pb-20 pt-32 lg:grid-cols-[1fr_1.25fr] lg:pb-24 lg:pt-40">
        <div>
          <h1 className="h-page">Contact us</h1>
          <p className="lead mt-5">Tell us what you need and we will put you in touch with the right engineer.</p>
          <h2 className="h-sub mt-10">Email</h2><a href={`mailto:${company.email}`} className="link mt-1 inline-block py-1 text-lg">{company.email}</a>
          <h2 className="h-sub mt-7">Headquarters</h2><address className="mt-2 not-italic text-soft">{company.legal}{company.address.map((l) => <span key={l} className="block">{l}</span>)}</address>
          <a className="link mt-2 inline-block py-1" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Plot+No+20+Sector+17+Airoli+Navi+Mumbai+400708">Open in Google Maps</a>
        </div>
        <div className="rounded-md border border-line bg-raise p-6 shadow-[0_24px_60px_-30px_#0b57e366] sm:p-9"><Suspense><ContactForm /></Suspense></div>
      </div></section>
      <OfficeEarth />
    </>
  );
}
