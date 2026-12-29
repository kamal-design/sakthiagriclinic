import { notFound } from "next/navigation";
import { PRODUCTS } from "@/lib/data";
import { routing } from "@/i18n/routing";
import { ProductDetailClient } from "./ProductDetailClient";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PRODUCTS.map((p) => ({ locale, slug: p.slug }))
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }
  return <ProductDetailClient product={product} />;
}
