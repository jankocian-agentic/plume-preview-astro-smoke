import {
  createLatestPlume,
  createPlume,
  createRenderEvidence,
} from "@plume-press/sdk";
import {
  contentBindingSchema,
  deliveryDescriptorSchema,
} from "@plume-press/sdk/protocol";
import compiled from "#plume-delivery";
import generatedBinding from "../../.plume/binding.json";
import { schema } from "../../plume.schema";

// Compiled by `plume build --delivery …`; null in `astro dev` (private-delivery.ts).
const descriptor =
  compiled === null ? null : deliveryDescriptorSchema.parse(compiled);

export async function createCutoverReader(pinned = false) {
  const binding = contentBindingSchema.parse(generatedBinding);
  const endpoint = process.env.PLUME_ENDPOINT || "https://app.plume.press";
  // A Plume session preview only exists without a compiled descriptor.
  const preview = descriptor === null && process.env.PLUME_PREVIEW === "true";
  const latest = !pinned && descriptor?.mode === "production-ssr";
  const publicEndpoint =
    process.env.PLUME_CONTENT_ENDPOINT || "https://cms.plume.press";
  const requests: string[] = [];
  const request: typeof globalThis.fetch = async (input, init) => {
    const url = new URL(
      input instanceof Request ? input.url : input.toString(),
    );
    if (!preview) requests.push(url.pathname + url.search);
    return globalThis.fetch(input, init);
  };
  const reader = latest
    ? await createLatestPlume({
        schema,
        siteId: descriptor.binding.siteId,
        endpoint: publicEndpoint,
        fetch: request,
      })
    : createPlume({
        schema,
        binding,
        endpoint: preview ? endpoint : publicEndpoint,
        mode: preview ? "preview" : "published",
        fetch: request,
      });
  return {
    reader,
    requests,
    transport: preview ? "preview" : latest ? "latest" : "pinned",
  };
}

/** One reader per render: its list/get and the render evidence share it. */
export async function readCutover(pinned = false) {
  const { reader, requests, transport } = await createCutoverReader(pinned);
  const [listed, item] = await Promise.all([
    reader.collection("posts").list({ limit: 10 }),
    reader.collection("posts").get("01a11ee7-07b4-73c3-b247-0f6bd90cb729"),
  ]);
  return {
    transport,
    binding: reader.binding,
    requests,
    items: listed.items,
    item,
    evidence: descriptor
      ? createRenderEvidence(reader, descriptor, pinned ? "static" : undefined)
      : null,
  };
}
