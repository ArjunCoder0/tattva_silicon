import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { product, products } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = product((await params).slug);
  return p ? { title: p.name, description: p.text } : {};
}
export default async function ProductPage({ params }: Props) {
  const p = product((await params).slug);
  if (!p) notFound();
  return <ProductView p={p} />;
}
