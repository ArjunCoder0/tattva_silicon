import type { Metadata } from "next";
import ContactFilm from "@/components/ContactFilm";

export const metadata: Metadata = { title: "Contact us", description: "Ask for a quote, plan training or start a project with TattvaSilicon. Headquarters in Airoli, Navi Mumbai." };

export default function Contact() {
  return <ContactFilm />;
}
