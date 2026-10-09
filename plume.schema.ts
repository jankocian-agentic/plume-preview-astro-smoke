import { defineSchema } from "@plume-press/cli/schema";

export const schema = defineSchema({
  collections: [
    {
      name: "posts",
      label: "Posts",
      fields: [
        { name: "title", kind: "text", label: "Title", required: true },
        { name: "summary", kind: "text", label: "Summary" },
        { name: "image", kind: "image", label: "Image" },
        { name: "body", kind: "richText", label: "Body" },
        { name: "attachment", label: "Attachment", kind: "file" },
      ],
    },
  ],
});
