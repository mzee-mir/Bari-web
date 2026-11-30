import type { StructureResolver } from "sanity/structure"

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Bari Web")
    .items([
      S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.listItem().title("About page").id("aboutPage").child(S.document().schemaType("aboutPage").documentId("aboutPage")),
      S.divider(),
      S.documentTypeListItem("websitePackage").title("Website packages"),
      S.documentTypeListItem("carePlan").title("Care plans"),
      S.documentTypeListItem("extra").title("Extras"),
      S.documentTypeListItem("sampleSite").title("Template samples"),
      S.divider(),
      S.documentTypeListItem("teamMember").title("Team"),
      S.documentTypeListItem("faq").title("FAQs"),
    ])
