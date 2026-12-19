import Image from "next/image";
import { photoUrl, type Img } from "@/lib/catalog";

// Unsplash photo that fills its parent. The parent must be positioned
// (the frame-* utilities are) and sets the aspect ratio.
export function Photo({
  image,
  sizes,
  priority = false,
  className = "",
}: {
  image: Img | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const src = image && photoUrl(image.id);
  if (!src || !image) return null;
  return (
    <div className={`relative h-full w-full ${className}`}>
      <Image
        src={src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={priority}
        className="bg-stone-50 object-cover"
      />
    </div>
  );
}
