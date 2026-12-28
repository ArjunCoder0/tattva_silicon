import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Assistant from "@/components/Assistant";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { QuoteProvider } from "@/components/Quote";
import { company } from "@/lib/content";

export const metadata: Metadata = {
  metadataBase: new URL(company.site),
  title: { default: "TattvaSilicon: semiconductor training, services and products", template: "%s | TattvaSilicon" },
  description: "TattvaSilicon designs chips and embedded systems, builds technology products and trains semiconductor engineers. For industry, universities and students.",
  openGraph: { type: "website", siteName: "TattvaSilicon", images: ["/images/chip-poster.jpg"] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#040b1f" };

const theme = `try{var t=localStorage.getItem("ts-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;
const org = { "@context": "https://schema.org", "@type": "Organization", name: company.name, legalName: company.legal, url: company.site, email: company.email, address: { "@type": "PostalAddress", streetAddress: "Plot No 20, Sector 17, Airoli", addressLocality: "Navi Mumbai", postalCode: "400708", addressRegion: "Maharashtra", addressCountry: "IN" } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </head>
      <body>
        <a href="#main" className="btn btn-gold fixed left-4 top-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <QuoteProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <Assistant />
        </QuoteProvider>
      </body>
    </html>
  );
}
