"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { audienceForm, company, followUps, product, topics } from "@/lib/content";
import { useQuote } from "./Quote";

// Set NEXT_PUBLIC_FORM_ENDPOINT to a form service that accepts JSON, and messages are sent from the page.
// Until then the last step hands the finished message to the visitor's own email.
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;
const KEY = "ts-enquiry";
const steps = ["About you", "Your request", "Your details"];
const blank = { audience: "", topic: "", detail: "", message: "", name: "", email: "", phone: "", org: "" };
type Values = typeof blank;
type Errors = Partial<Record<keyof Values, string>>;

const icons: Record<string, string> = {
  industry: "M3 21V10l6 4v-4l6 4V4h6v17zM7 17.5h2M12 17.5h2M17 17.5h1",
  university: "M2 9l10-5 10 5-10 5zM6 11.5V17q6 4 12 0v-5.500M22 9v6",
  student: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21q0-7 8-7t8 7",
};

/** Three short steps. `onProgress` gets 0..1 as the form fills up, and drives the light on the Earth. */
export default function ContactForm({ onProgress }: { onProgress?: (share: number) => void }) {
  const wanted = useSearchParams().get("topic");
  const { items, toggle, clear } = useQuote();
  const [v, setV] = useState<Values>(blank);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "busy" | "failed" | "sent" | "ready">("idle");
  const [copied, setCopied] = useState(false);
  const top = useRef<HTMLHeadingElement>(null), form = useRef<HTMLFormElement>(null), moved = useRef(false), loaded = useRef(false);

  const who = audienceForm.find((a) => a.id === v.audience);
  const ask = followUps[`${v.audience}:${v.topic}`] ?? followUps[v.topic];
  const named = (id: string) => who?.rename?.[id] ?? topics.find((t) => t.id === id)?.label ?? "";
  const list = v.topic === "quote" ? items.map((s) => product(s)!.name) : [];

  // Keep an unfinished message while the visitor looks at other pages
  useEffect(() => {
    let kept: Values = blank;
    try { kept = { ...blank, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") }; } catch {}
    if (topics.some((t) => t.id === wanted) && wanted !== kept.topic) kept = { ...kept, topic: wanted!, detail: "" };
    setV(kept);
    loaded.current = true;
  }, [wanted]);
  useEffect(() => { if (loaded.current && v !== blank) try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch {} }, [v]);

  const done = state === "sent" || state === "ready";
  const filled = [v.audience, v.topic, v.detail || v.message, v.name, v.email].filter(Boolean).length;
  useEffect(() => onProgress?.(done ? 1 : filled * 0.17), [done, filled, onProgress]);
  useEffect(() => {
    if (!moved.current) return;
    top.current?.focus({ preventScroll: true });
    // A new step starts at its top, also when the last one was scrolled
    if (top.current && top.current.getBoundingClientRect().top < 110) scrollTo({ top: 0, behavior: "instant" });
  }, [step, done]);

  const put = (part: Partial<Values>) => { setV((x) => ({ ...x, ...part })); setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in part) && !("detail" in part && k === "message")))); };
  const go = (n: number) => { moved.current = true; setErrors({}); setState("idle"); setStep(n); };
  const choose = (id: string) => {
    const a = audienceForm.find((x) => x.id === id)!;
    const topic = a.topics.includes(v.topic) ? v.topic : items.length && a.topics.includes("quote") ? "quote" : "";
    put({ audience: id, topic, detail: id === v.audience ? v.detail : "" });
    go(1);
  };
  const show = (e: Errors) => {
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus());
    return !first;
  };

  const text = [
    `Name: ${v.name}`, `Email: ${v.email}`, v.phone && `Phone: ${v.phone}`, v.org && `${who?.org}: ${v.org}`,
    `I am from: ${who?.name}`, `About: ${named(v.topic)}`, ask && v.detail && `${ask.label} ${v.detail}`, list.length && `Products: ${list.join(", ")}`,
    v.message && `\n${v.message}`,
  ].filter(Boolean).join("\n");
  const subject = `Website enquiry: ${named(v.topic)}`;

  const next = async (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      const bad: Errors = {};
      if (!v.topic) bad.topic = "Choose what this is about.";
      else if (!v.message.trim() && !v.detail && !list.length) bad.message = "Tell us a little about what you need.";
      if (show(bad)) go(2);
      return;
    }
    const bad: Errors = {};
    if (!v.name.trim()) bad.name = "Enter your name.";
    if (!/^\S+@\S+\.\S{2,}$/.test(v.email.trim())) bad.email = v.email ? "Check this address. It should look like name@example.com." : "Enter your email, so that we can reply.";
    if (v.phone && v.phone.replace(/\D/g, "").length < 7) bad.phone = "Check this number, or leave it empty.";
    if (!show(bad)) return;
    moved.current = true;
    if (!ENDPOINT) return setState("ready");
    setState("busy");
    try {
      const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...v, subject, topic: named(v.topic), products: list }) });
      if (!r.ok) throw new Error(String(r.status));
      if (list.length) clear();
      setState("sent");
      try { sessionStorage.removeItem(KEY); } catch {}
    } catch { setState("failed"); }
  };
  const again = () => { setV({ ...blank }); setCopied(false); go(0); };

  const title = "text-[1.45rem] outline-none sm:text-[1.6rem]";
  if (state === "sent") return (
    <div role="status" className="panel-in py-4">
      <Tick /><h2 ref={top} tabIndex={-1} className={`mt-5 ${title}`}>Thank you, {v.name.trim().split(" ")[0]}</h2>
      <p className="mt-2 text-soft">Your message is on its way to our team. We will reply to {v.email}.</p>
      <button type="button" className="btn btn-line mt-6" onClick={again}>Write another message</button>
    </div>
  );
  if (state === "ready") {
    const q = `su=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    return (
      <div className="panel-in">
        <h2 ref={top} tabIndex={-1} className={title}>Your message is ready to send</h2>
        <p className="mt-2 text-soft">Open it in your email and press send there. It has not been sent yet.</p>
        <pre className="mt-4 max-h-[170px] overflow-y-auto whitespace-pre-wrap rounded-md border border-line bg-bg p-4 font-sans text-[15px] leading-snug" tabIndex={0} aria-label="Your message">{text}</pre>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <a className="btn btn-gold sm:col-span-2" href={`mailto:${company.email}?subject=${q.slice(3)}`}>Open in my email app</a>
          <a className="btn btn-line" target="_blank" rel="noopener" href={`https://mail.google.com/mail/?view=cm&to=${company.email}&${q}`}>Open in Gmail</a>
          <button type="button" className="btn btn-line" onClick={() => navigator.clipboard?.writeText(`To: ${company.email}\n\n${text}`).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy message"}</button>
        </div>
        <button type="button" className="link mt-3 min-h-11" onClick={() => go(2)}>Change something</button>
      </div>
    );
  }

  const problem = (k: keyof Values) => errors[k] && <p id={`${k}-error`} className="mt-1.5 text-[15px] font-semibold text-[#b3261e]">{errors[k]}</p>;
  // A plain function, not a component, so that typing never loses its place
  const input = (k: keyof Values, label: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <div><label htmlFor={k} className="mb-1 block font-semibold">{label}{optional && <span className="font-normal text-soft"> (optional)</span>}</label>
      <input id={k} name={k} data-field={k} value={v[k]} onChange={(e) => put({ [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-error` : undefined} className="field aria-invalid:border-[#b3261e]" {...more} />{problem(k)}</div>
  );
  return (
    <form ref={form} onSubmit={next} noValidate>
      <div className="flex gap-1.5" aria-hidden>{steps.map((s, i) => <span key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><i className={`block h-full origin-left rounded-full bg-[#0b57e3] transition-transform duration-500 ${i <= step ? "" : "scale-x-0"}`} /></span>)}</div>
      <p className="mt-2.5 text-[15px] text-soft">Step {step + 1} of 3: {steps[step]}</p>
      <div key={step} className="form-step mt-3">
        {step === 0 && <>
          <h2 ref={top} tabIndex={-1} className={title}>Who is writing?</h2>
          <div className="mt-4 grid gap-2.5">
            {audienceForm.map((a) => (
              <button key={a.id} type="button" onClick={() => choose(a.id)} aria-pressed={a.id === v.audience} className={`group flex items-center gap-4 rounded-md border-[1.5px] p-3 text-left transition-all duration-200 hover:border-[#0b57e3] hover:bg-[#eef5ff] sm:p-3.5 ${a.id === v.audience ? "border-[#0b57e3] bg-[#eef5ff]" : "border-line bg-bg"}`}>
                <span className="grid size-12 shrink-0 place-items-center rounded bg-navy text-[#62ccff] transition-colors group-hover:bg-[#0b57e3] group-hover:text-white"><svg viewBox="0 0 24 24" aria-hidden className="size-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[a.id]} /></svg></span>
                <span className="flex-1"><b className="block font-display text-lg leading-tight">{a.name}</b><span className="block text-[15px] leading-snug text-soft">{a.text}</span></span>
                <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0 text-[#0b57e3] transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 8h11M9 3.500 13.500 8 9 12.500" /></svg>
              </button>
            ))}
          </div>
        </>}
        {step === 1 && <>
          <h2 ref={top} tabIndex={-1} className={title}>What do you need?</h2>
          <Pills name="topic" label="What is this about?" hide options={who!.topics.map((t) => [t, named(t)])} value={v.topic} set={(topic) => put({ topic, detail: "" })} bad={!!errors.topic} />
          {problem("topic")}
          {v.topic === "quote" && <div className="panel-in mt-4">
            <p className="font-semibold">Products in your quote</p>
            {items.length ? <ul className="mt-1 max-h-[150px] divide-y divide-line overflow-y-auto border-y border-line">{items.map((s) => <li key={s} className="flex items-center justify-between gap-4">{product(s)!.name}<button type="button" className="link min-h-11 px-2" onClick={() => toggle(s)} aria-label={`Remove ${product(s)!.name}`}>Remove</button></li>)}</ul> : <p className="text-soft">Nothing added yet. <Link href="/products" className="link">Choose products</Link>, or describe what you need below.</p>}
          </div>}
          {ask && <div key={ask.label} className="panel-in"><Pills name="detail" label={ask.label} options={ask.options.map((o) => [o, o])} value={v.detail} set={(detail) => put({ detail })} /></div>}
          <div className="mt-4"><label htmlFor="message" className="mb-1 block font-semibold">Your message{(v.detail || list.length > 0) && <span className="font-normal text-soft"> (optional)</span>}</label>
            <textarea id="message" name="message" data-field="message" rows={3} value={v.message} onChange={(e) => put({ message: e.target.value })} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} className="field block aria-invalid:border-[#b3261e]" />{problem("message")}</div>
        </>}
        {step === 2 && <>
          <h2 ref={top} tabIndex={-1} className={title}>Where should we reply?</h2>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            {input("name", "Name", { autoComplete: "name", required: true })}
            {input("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", required: true })}
            {input("org", who!.org, { autoComplete: "organization" }, true)}
            {input("phone", "Phone", { type: "tel", autoComplete: "tel", inputMode: "tel" }, true)}
          </div>
          <p className="mt-4 text-[15px] leading-snug text-soft">We use these details only to reply. See our <Link href="/privacy-policy" className="link">privacy policy</Link>.</p>
          <div role="alert">{state === "failed" && <p className="mt-3 font-semibold text-[#b3261e]">Your message was not sent. Try again, or write to <a className="underline" href={`mailto:${company.email}`}>{company.email}</a>.</p>}</div>
        </>}
      </div>
      {step > 0 && <div className="mt-5 flex gap-3">
        <button type="button" className="btn btn-line" onClick={() => go(step - 1)}>Back</button>
        <button className="btn btn-gold flex-1" disabled={state === "busy"}>{step === 1 ? "Continue" : state === "busy" ? "Sending" : ENDPOINT ? "Send message" : "Prepare my message"}</button>
      </div>}
    </form>
  );
}

function Pills({ name, label, hide, options, value, set, bad }: { name: string; label: string; hide?: boolean; options: [string, string][]; value: string; set: (v: string) => void; bad?: boolean }): ReactNode {
  return (
    <fieldset className="mt-4">
      <legend className={hide ? "sr-only" : "mb-2 font-semibold"}>{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, text], i) => (
          <label key={id} className="relative">
            <input type="radio" name={name} data-field={i ? undefined : name} checked={id === value} onChange={() => set(id)} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
            <span className={`flex min-h-11 items-center rounded border-[1.5px] px-3.5 py-1.5 text-[15px] font-semibold leading-tight transition-colors peer-checked:border-[#0b57e3] peer-checked:bg-[#0b57e3] peer-checked:text-white peer-hover:border-[#0b57e3] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${bad ? "border-[#b3261e]" : "border-line bg-bg"}`}>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
const Tick = () => <svg viewBox="0 0 48 48" aria-hidden className="size-14" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="24" cy="24" r="22" className="fill-[#0b57e3]" /><path d="M14 25l7 7 13-15" stroke="#fff" strokeWidth="3.500" pathLength={1} className="tick" /></svg>;
