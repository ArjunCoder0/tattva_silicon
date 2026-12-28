"use client";
import { useState } from "react";
import type { GatewayView } from "@/lib/scenes/gateway";
import type { Pose } from "@/lib/scenes/humanoid";
import Stage3D from "./Stage3D";

const robot = () => import("@/lib/scenes/humanoid").then((m) => m.makeHumanoid);
const gateway = () => import("@/lib/scenes/gateway").then((m) => m.makeGateway);
const robotViews: [Pose, string][] = [["stand", "Stand"], ["wave", "Wave"], ["carry", "Carry a chip"], ["parts", "See the parts"]];
const gatewayViews: [GatewayView, string][] = [["closed", "Closed"], ["open", "Open the case"], ["live", "Send readings"]];

function Buttons<T extends string>({ of, now, set, label }: { of: [T, string][]; now: T; set: (v: T) => void; label: string }) {
  return <div role="group" aria-label={label} className="absolute inset-x-3 bottom-3 flex flex-wrap justify-center gap-2">{of.map(([id, name]) => <button key={id} type="button" aria-pressed={id === now} onClick={() => set(id)} className={`min-h-11 rounded border px-4 font-semibold transition-colors ${id === now ? "border-gold bg-gold text-navy" : "border-line bg-bg/85 hover:border-ink"}`}>{name}</button>)}</div>;
}

/** A device you can turn, open and move. */
export default function DeviceView({ slug, className = "" }: { slug: string; className?: string }) {
  const [pose, setPose] = useState<Pose>("stand");
  const [view, setView] = useState<GatewayView>("closed");
  const box = `relative overflow-hidden rounded-md border border-line bg-[radial-gradient(ellipse_at_50%_60%,color-mix(in_srgb,var(--blue)_30%,var(--bg)),var(--bg)_75%)] ${className}`;
  return slug === "humanoid-robotics-platform" ? (
    <div className={box}><Stage3D load={robot} value={pose} label="Humanoid robot you can turn. Its head follows your pointer" className="h-[calc(100%-56px)] max-sm:h-[calc(100%-108px)]" /><Buttons of={robotViews} now={pose} set={setPose} label="Robot pose" /></div>
  ) : (
    <div className={box}><Stage3D load={gateway} value={view} label="Industrial IoT gateway you can turn and open" className="h-[calc(100%-56px)] max-sm:h-[calc(100%-108px)]" /><Buttons of={gatewayViews} now={view} set={setView} label="Gateway view" /></div>
  );
}
