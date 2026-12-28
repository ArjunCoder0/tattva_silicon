"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { company, product, topics } from "@/lib/content";
import { useQuote } from "./Quote";

// Set NEXT_PUBLIC_FORM_ENDPOINT to a form service that accepts JSON, and messages are sent from the page.
// Until then the form prepares an email in the visitor's own mail app.
const ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT;

export default function ContactForm() {
  const wanted = useSearchParams().get("topic");
  const { items, toggle, clear } = useQuote();
  const [topic, setTopic] = useState("service");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "failed" | "mail">("idle");
  const [mail, setMail] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (topics.some((t) => t.id === wanted)) setTopic(wanted!); else if (items.length) setTopic("quote"); }, [wanted, items.length]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const about = topics.find((t) => t.id === topic)!.label;
    const list = topic === "quote" ? items.map((s) => product(s)!.name) : [];
    const body = [
      `Name: ${f.name}`,
      `Email: ${f.email}`,
      ...(f.org ? [`Organisation: ${f.org}`] : []),
      `About: ${about}`,
      ...(list.length ? [`Products: ${list.join(", ")}`] : []),
      "",
      f.message,
    ].join("\n");
    if (!ENDPOINT) {
      setMail(body);
      setState("mail");
      window.location.href = `mailto:${company.email}?subject=${encodeURIComponent(`Website enquiry: ${about}`)}&body=${encodeURIComponent(body)}`;
      return;
    }
    setState("busy");
    try {
      const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...f, topic: about, products: list }) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      clear();
      setState("sent");
    } catch { setState("failed"); }
  };

  if (state === "sent") return <div role="status"><h2 className="h-sec">Message sent</h2><p className="lead mt-4">Thank you. We will reply by email.</p></div>;
  const lab = "mb-1.5 block font-semibold";
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2"><label htmlFor="topic" className={lab}>What is this about?</label><select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="field">{topics.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select></div>
      {topic === "quote" && (
        <div className="sm:col-span-2">
          <p className={lab}>Products in your quote</p>
          {items.length ? <ul className="divide-y divide-line border-y border-line">{items.map((s) => <li key={s} className="flex items-center justify-between gap-4 py-1">{product(s)!.name}<button type="button" className="link min-h-11 px-2" onClick={() => toggle(s)} aria-label={`Remove ${product(s)!.name}`}>Remove</button></li>)}</ul> : <p className="text-soft">Nothing added yet. <Link href="/products" className="link">Choose products</Link></p>}
        </div>
      )}
      <div><label htmlFor="name" className={lab}>Name</label><input id="name" name="name" required autoComplete="name" className="field" /></div>
      <div><label htmlFor="email" className={lab}>Email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
      <div className="sm:col-span-2"><label htmlFor="org" className={lab}>Company or university <span className="font-normal text-soft">(optional)</span></label><input id="org" name="org" autoComplete="organization" className="field" /></div>
      <div className="sm:col-span-2"><label htmlFor="message" className={lab}>Message</label><textarea id="message" name="message" required rows={5} className="field" /></div>
      <div className="sm:col-span-2"><button className="btn btn-gold" disabled={state === "busy"}>{state === "busy" ? "Sending" : ENDPOINT ? "Send message" : "Write the email"}</button>
        <p className="mt-3 text-[15px] text-soft">We use these details only to reply. See our <Link href="/privacy-policy" className="link">privacy policy</Link>.</p></div>
      <div role="status" className="empty:hidden sm:col-span-2">
        {state === "failed" && <p>Your message was not sent. Try again, or email <a className="link" href={`mailto:${company.email}`}>{company.email}</a>.</p>}
        {state === "mail" && <div className="rounded-md border border-line p-5"><p className="font-semibold">Your email app should open with this message. Press send there to finish.</p><p className="mt-1 text-soft">If it did not open, copy the message and send it to {company.email}.</p><pre className="mt-3 whitespace-pre-wrap font-sans text-[15px]">{mail}</pre><button type="button" className="btn btn-line mt-4" onClick={() => navigator.clipboard.writeText(mail).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy message"}</button></div>}
      </div>
    </form>
  );
}
