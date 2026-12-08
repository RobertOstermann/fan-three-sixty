import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "cn";

import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type TabSearch = Record<string, unknown>;

const ACTIVE_CLASS =
  "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground dark:bg-primary dark:hover:bg-primary/50";

const SIZE_CLASSES = {
  default: "px-3 sm:px-4",
  lg: "px-3 sm:px-4 md:px-6 md:text-lg",
};

type SearchTabsProps<T extends string> = {
  tabs: readonly T[];
  /** The tab shown, from the `tab` search param */
  current: T;
  labels: Record<T, TranslationKey>;
  /** The `nav`'s accessible name */
  label?: TranslationKey;
  /**
   * The search a tab opens with on its first visit, such as a default filter.
   *
   * @default { tab }
   */
  getDefaultSearch?: (tab: T) => TabSearch;
  /**
   * `lg` for a page's main tabs, `default` for tabs below a record's details.
   *
   * @default "default"
   */
  size?: keyof typeof SIZE_CLASSES;
};

/**
 * A page's tabs, kept in the `tab` search param. Each tab keeps its own table
 * search, filters, sorting, and page: leaving a tab saves its search, and
 * coming back restores it. The saved search drops the open sheet (`open` and
 * `uid`), so a sheet doesn't follow the user to another tab.
 */
export function SearchTabs<T extends string>(props: SearchTabsProps<T>) {
  const {
    tabs,
    current,
    labels,
    label,
    getDefaultSearch = (tab: T) => ({ tab }),
    size = "default",
  } = props;

  const { t } = useTranslation();
  const [savedSearches, setSavedSearches] = useState<
    Partial<Record<T, TabSearch>>
  >({});
  // Includes the table's params, which the route's search schema doesn't type
  const currentSearch: TabSearch = useLocation().search;

  const onLeaveTab = () =>
    setSavedSearches((previous) => ({
      ...previous,
      [current]: { ...currentSearch, open: undefined, uid: undefined },
    }));

  return (
    <nav
      aria-label={label && t(label)}
      className="flex w-max max-w-full flex-wrap gap-2 rounded-md bg-muted p-2"
    >
      {tabs.map((tab) => {
        const isActive = tab === current;
        const search: TabSearch = {
          ...(isActive
            ? currentSearch
            : (savedSearches[tab] ?? getDefaultSearch(tab))),
          tab,
        };

        return (
          <Button
            key={tab}
            variant="outline"
            className={SIZE_CLASSES[size]}
            nativeButton={false}
            render={
              <Link
                to="."
                search={search}
                resetScroll={false}
                onClick={isActive ? undefined : onLeaveTab}
                aria-current={isActive ? "page" : undefined}
                className={cn("bg-background", isActive && ACTIVE_CLASS)}
              />
            }
          >
            <Typography text={labels[tab]} />
          </Button>
        );
      })}
    </nav>
  );
}
