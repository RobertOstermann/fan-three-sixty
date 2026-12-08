import { createFileRoute } from "@tanstack/react-router";

import { LegalPage } from "@/router/routes/(shared)/-components/LegalPage";
import { pageHead } from "@/router/utils/seo";

export const Route = createFileRoute("/(shared)/privacy")({
  head: pageHead("pages.privacy.title"),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage
      title="pages.privacy.title"
      intro="pages.privacy.intro"
      sections={[
        {
          heading: "pages.privacy.collect.heading",
          body: "pages.privacy.collect.body",
        },
        {
          heading: "pages.privacy.use.heading",
          body: "pages.privacy.use.body",
        },
        {
          heading: "pages.privacy.storage.heading",
          body: "pages.privacy.storage.body",
        },
        {
          heading: "pages.privacy.cookies.heading",
          body: "pages.privacy.cookies.body",
        },
        {
          heading: "pages.privacy.deletion.heading",
          body: "pages.privacy.deletion.body",
        },
      ]}
    />
  );
}
