import { Link } from "@tanstack/react-router";

import { Typography } from "@/components/custom/Typography";
import type { TranslationKey } from "@/i18n/constants";

type Props = {
  title: TranslationKey;
  intro: TranslationKey;
  sections: { heading: TranslationKey; body: TranslationKey }[];
};

/** A legal document: a title, an introduction, and headed sections. */
export function LegalPage(props: Props) {
  const { title, intro, sections } = props;

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <Link to="/" className="text-sm underline">
        <Typography text="pages.legal.home" />
      </Link>
      <Typography as="h1" className="text-2xl font-semibold" text={title} />
      <Typography
        as="p"
        className="text-sm text-muted-foreground"
        text="pages.legal.updated"
      />
      <Typography as="p" text={intro} />

      {sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <Typography
            as="h2"
            className="text-lg font-semibold"
            text={section.heading}
          />
          <Typography as="p" text={section.body} />
        </section>
      ))}
    </main>
  );
}
