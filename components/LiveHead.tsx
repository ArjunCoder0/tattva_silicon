import type { ReactNode } from "react";
import Backdrop from "./Backdrop";

/** Opening of an inner page: words on the left, something live on the right (above the words on phones). */
export default function LiveHead({ title, text, visual, children }: { title: string; text: string; visual: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <Backdrop className="max-lg:h-[430px] max-lg:[mask-image:linear-gradient(#000_60%,transparent)]" />
      <div className="wrap relative grid gap-x-10 pb-14 pt-[76px] lg:min-h-[min(860px,100svh)] lg:grid-cols-[1fr_1.2fr] lg:items-center lg:pb-12 lg:pt-24">
        <div className="min-w-0 max-lg:-mx-5 lg:order-2 lg:-mr-[clamp(20px,4vw,56px)]">{visual}</div>
        <div className="max-lg:pt-6 lg:order-1">
          <h1 className="h-page">{title}</h1>
          <p className="lead mt-6 max-w-[32em]">{text}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
