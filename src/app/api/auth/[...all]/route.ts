import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);
export const GET = handler.GET;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.BETTER_AUTH_URL;
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin && (!expected || origin !== new URL(expected).origin))
  ) {
    return Response.json({ message: "Origin not allowed" }, { status: 403 });
  }
  return handler.POST(request);
}
