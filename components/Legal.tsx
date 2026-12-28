import { Fragment } from "react";

export default function Legal({ rows }: { rows: string[][] }) {
  return (
    <div data-theme="light" className="band"><article className="wrap pb-24 pt-32 lg:pt-44"><div className="max-w-[44em]">{rows.map(([t, x], i) => <Fragment key={i}>{t === "h1" ? <h1 className="h-page mb-4">{x}</h1> : t === "h2" ? <h2 className="mb-3 mt-10 text-2xl">{x}</h2> : t === "li" ? <p role="listitem" className="ml-5 list-item list-disc text-soft">{x}</p> : <p className="mb-3 text-soft">{x}</p>}</Fragment>)}</div></article></div>
  );
}
