import type { Metadata } from "next";
import { heroImage, photoUrl } from "./catalog";

export const origin = new URL(
  process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    "http://localhost:3000",
).origin;

export function pageMeta(
  path: string,
  title: string,
  description: string,
  id = heroImage.id,
): Metadata {
  const image = photoUrl(id);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Atelier",
      type: "website",
      images: image ? [image] : [],
    },
  };
}
