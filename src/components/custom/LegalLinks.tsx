import { Link } from "@tanstack/react-router";

import { useTranslation } from "@/i18n/hooks";

/** Links to the legal pages, which Google requires the home page to show. */
export function LegalLinks() {
  const { t } = useTranslation();

  return (
    <footer className="flex gap-4 text-sm text-muted-foreground">
      <Link to="/privacy" className="underline">
        {t("components.legal_links.privacy")}
      </Link>
      <Link to="/terms" className="underline">
        {t("components.legal_links.terms")}
      </Link>
    </footer>
  );
}
