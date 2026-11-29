import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"
import { visionTool } from "@sanity/vision"
import { schemaTypes, singletonTypes } from "./schemaTypes"
import { structure } from "./structure"

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "your-project-id"
const dataset = process.env.SANITY_STUDIO_DATASET || "production"

export default defineConfig({
  name: "bari-web",
  title: "Bari Web",
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    // Settings and the About page exist once: no "create new" or "duplicate" for them.
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType) ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action)) : actions,
  },
})
