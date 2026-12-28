"use client";
import type { Product } from "@/lib/content";
import { ChipView } from "./ChipExplorer";
import DeviceView from "./DeviceView";
import SoftwareDemo from "./SoftwareDemo";

/** The live picture on a product's own page. */
export default function ProductFigure({ p }: { p: Product }) {
  if (p.group === "software") return <SoftwareDemo slug={p.slug} name={p.name} />;
  if (p.group === "devices") return <DeviceView slug={p.slug} className="h-[520px] lg:h-[600px]" />;
  return <ChipView value={p.slug} onPick={() => {}} className="h-[380px] sm:h-[480px] lg:h-[560px]" />;
}
