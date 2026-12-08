import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/router/routes/(shared)/-components/LegalPage";

export const Route = createFileRoute("/(shared)/terms")({
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage
      title="pages.terms.title"
      intro="pages.terms.intro"
      sections={[
        {
          heading: "pages.terms.purpose.heading",
          body: "pages.terms.purpose.body",
        },
        {
          heading: "pages.terms.use.heading",
          body: "pages.terms.use.body",
        },
        {
          heading: "pages.terms.warranty.heading",
          body: "pages.terms.warranty.body",
        },
        {
          heading: "pages.terms.changes.heading",
          body: "pages.terms.changes.body",
        },
        {
          heading: "pages.terms.contact.heading",
          body: "pages.terms.contact.body",
        },
      ]}
    />
  );
}
