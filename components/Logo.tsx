const T = "M147 226H783L702 332H484Q449 332 449 367V764L346 663V367Q346 332 310 332H227Z";
const S = "M488 439H620A153 153 0 0 1 620 745H488V655H618A60 60 0 0 0 618 535H540A52 52 0 0 1 488 483Z";

/** TS mark. Light travels slowly round each letter. */
export function Mark({ className = "h-12 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="128 206 676 578" className={className} aria-hidden>
      <defs><linearGradient id="ts-fill" x2="0" y2="1"><stop stopColor="#154f86" /><stop offset="1" stopColor="#081a3d" /></linearGradient></defs>
      {[T, S].map((d, i) => (
        <g key={i} strokeLinejoin="round">
          <path d={d} fill="url(#ts-fill)" stroke="#3d9fe0" strokeWidth="17" />
          <path d={d} pathLength={100} fill="none" stroke="#e4f8ff" strokeWidth="17" strokeLinecap="round" className={`logo-trace ${i ? "logo-trace-s" : ""}`} />
        </g>
      ))}
      <g stroke="#8fdcff" strokeWidth="7" fill="none" strokeLinecap="round">
        <path d="M250 268H330l24 24h80M560 268h80l-24 26M398 400V640l-24 24M398 700v-26" />
        <path d="M540 485h84a106 106 0 0 1 92 70M716 640a106 106 0 0 1-96 60h-80" />
      </g>
      <g fill="#e4f8ff"><circle cx="398" cy="352" r="17" /><circle cx="250" cy="268" r="10" /><circle cx="560" cy="268" r="10" /><circle cx="540" cy="700" r="10" /></g>
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-3">
      <Mark className="h-11 w-auto sm:h-[54px]" />
      <span className="font-display text-[1.45rem] font-bold leading-none tracking-[-0.03em] sm:text-[1.8rem]">Tattva<span className="text-sky">Silicon</span></span>
    </span>
  );
}
