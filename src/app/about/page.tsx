import { pageMeta } from "@/lib/seo";
import { storyImage } from "@/lib/catalog";
import { Photo } from "@/components/photo";

export const metadata = pageMeta(
  "/about",
  "Our Story — Atelier",
  "Quiet pieces, built to last",
  storyImage.id,
);
export default function About() {
  return (
    <main className="container-narrow section-y split items-center">
      <div className="frame-product">
        <Photo
          image={storyImage}
          sizes="(min-width:768px) 50vw, 100vw"
          priority
        />
      </div>
      <div className="stack py-8 md:px-8">
        <p className="eyebrow">Our story</p>
        <h1>Quiet pieces, built to last</h1>
        <p id="craft" className="text-base text-ink-soft">
          Every piece begins with material and proportion. We work with small
          workshops and keep our collections tight, so what you choose stays in
          your wardrobe for years.
        </p>
      </div>
    </main>
  );
}
