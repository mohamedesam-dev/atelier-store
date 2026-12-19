import { catalog } from "@/lib/store";
import { BagContents } from "@/components/bag";
export const metadata = {
  title: "Shopping Bag — Atelier",
  robots: { index: false },
};
export default async function Cart() {
  const { products } = await catalog();
  return (
    <main className="container-prose section-y min-h-screen">
      <h1>Shopping bag</h1>
      <BagContents
        products={products.map(({ slug, name, priceCents, stock }) => ({
          slug,
          name,
          priceCents,
          stock,
        }))}
      />
    </main>
  );
}
