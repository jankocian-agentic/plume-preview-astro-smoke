import { createLatestPlume, createPlume } from "@plume-press/sdk";
import { contentBindingSchema } from "@plume-press/sdk/protocol";
import generatedBinding from "../../.plume/binding.json";
import { schema } from "../../plume.schema";

export async function createCutoverReader(pinned = false) {
  const binding = contentBindingSchema.parse(generatedBinding);
  const endpoint = process.env.PLUME_ENDPOINT || "https://app.plume.press";
  const preview =
    !!process.env.PLUME_READ_TOKEN || process.env.PLUME_PREVIEW === "true";
  const publicEndpoint =
    process.env.PLUME_CONTENT_ENDPOINT || "https://content.plume.press";
  const requests: string[] = [];
  const request: typeof globalThis.fetch = async (input, init) => {
    const url = new URL(
      input instanceof Request ? input.url : input.toString(),
    );
    if (!preview) requests.push(url.pathname + url.search);
    return globalThis.fetch(input, init);
  };
  const reader = preview
    ? createPlume({
        schema,
        binding,
        endpoint,
        mode: "preview",
        token: process.env.PLUME_READ_TOKEN,
        fetch: request,
      })
    : pinned
      ? createPlume({
          schema,
          binding,
          endpoint: publicEndpoint,
          mode: "published",
          fetch: request,
        })
      : await createLatestPlume({
          schema,
          siteId: binding.siteId,
          endpoint: publicEndpoint,
          fetch: request,
        });
  return {
    reader,
    requests,
    transport: preview ? "preview" : pinned ? "pinned" : "latest",
  };
}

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
  };
}
