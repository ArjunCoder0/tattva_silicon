import type { ReactNode } from "react";
import { asset } from "@/lib/asset";

/** Opening of every inner page: words on the left, one large picture on the right edge. */
export default function PageHead({ title, text, image, alt, children, position = "center" }: { title: string; text: string; image: string; alt: string; children?: ReactNode; position?: string }) {
  return (
    <section className="relative overflow-hidden bg-[#040b1f] text-white lg:min-h-[600px]">
      <div className="relative h-[250px] sm:h-[340px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]">
        <img src={asset(image)} alt={alt} className="size-full object-cover" style={{ objectPosition: position }} fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040b1f] via-[#040b1f]/20 to-[#040b1f]/60 lg:bg-gradient-to-r lg:from-[#040b1f] lg:via-[#040b1f]/45 lg:to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#040b1f]/90 to-transparent" />
      </div>
      <div className="wrap relative pb-14 lg:flex lg:min-h-[600px] lg:items-center lg:pb-14 lg:pt-32">
        <div className="max-w-[620px]">
          <h1 className="h-page">{title}</h1>
          <p className="lead mt-6 !text-[#c3cfe8]">{text}</p>
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
}
