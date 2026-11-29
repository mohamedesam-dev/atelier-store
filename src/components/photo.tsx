import Image from "next/image";
import type { Img } from "@/lib/catalog";

// Remote Unsplash photo that fills its parent. The parent must be positioned
// (the frame-* utilities are) and sets the aspect ratio.
export function Photo({
  image,
  sizes,
  priority = false,
  className = "",
}: {
  image: Img;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative h-full w-full ${className}`}>
      <Image
        src={`https://images.unsplash.com/photo-${image.id}?auto=format&fit=crop&w=1400&q=75`}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="bg-stone-50 object-cover"
      />
    </div>
  );
}
