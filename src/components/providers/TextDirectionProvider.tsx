import type { PropsWithChildren } from "react";
import { useLayoutEffect } from "react";

import { DirectionProvider } from "@/components/shadcn/ui/direction";
import { useTranslation } from "@/i18n/hooks";

/**
 * Sets the document's `dir` and gives Base UI the same direction, from the
 * current language (or forced right to left). Mounted above the router, so the
 * sidebar and the page always agree, even on the root route's pending screen.
 */
export function TextDirectionProvider(props: PropsWithChildren) {
  const { children } = props;
  const { isRTL } = useTranslation();
  const direction = isRTL ? "rtl" : "ltr";

  useLayoutEffect(() => {
    document.documentElement.setAttribute("dir", direction);
  }, [direction]);

  return (
    <DirectionProvider direction={direction}>{children}</DirectionProvider>
  );
}
