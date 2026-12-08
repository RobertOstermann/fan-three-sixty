import { Link } from "@tanstack/react-router";

import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  title: TranslationKey;
  intro: TranslationKey;
  sections: { heading: TranslationKey; body: TranslationKey }[];
};

/** A legal document: a title, an introduction, and headed sections. */
export function LegalPage(props: Props) {
  const { title, intro, sections } = props;

  const { t } = useTranslation();

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <Link to="/" className="text-sm underline">
        {t("pages.legal.home")}
      </Link>
      <h1 className="text-2xl font-semibold">{t(title)}</h1>
      <p className="text-sm text-muted-foreground">
        {t("pages.legal.updated")}
      </p>
      <p>{t(intro)}</p>

      {sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{t(section.heading)}</h2>
          <p>{t(section.body)}</p>
        </section>
      ))}
    </main>
  );
}
