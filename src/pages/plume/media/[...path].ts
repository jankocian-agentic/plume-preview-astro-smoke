import type { APIRoute } from "astro";
import { createCutoverReader } from "../../../lib/plume-cutover";

export const GET: APIRoute = async ({ request }) => {
  const { reader } = await createCutoverReader(true);
  return (
    (await reader.handleMedia(request)) ??
    new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    })
  );
};

export const HEAD: APIRoute = GET;
