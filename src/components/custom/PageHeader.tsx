import type { ComponentProps, ReactNode } from "react";
import { Children, Fragment, isValidElement } from "react";
import { createLink } from "@tanstack/react-router";
import { cn } from "cn";
import { ChevronRight } from "lucide-react";

import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type PageHeaderProps = {
  /** A {@link Breadcrumb} above the title */
  breadcrumb?: ReactNode;
  /** The page's name: a record's name, or a `Typography` for a translation */
  title: ReactNode;
  /** A line under the title, such as the record's ID or parent */
  subtitle?: ReactNode;
  /** Buttons beside the title, which wrap under it on narrow screens */
  actions?: ReactNode;
  className?: string;
  /**
   * `h2` for a section further down a page.
   *
   * @default "h1"
   */
  titleAs?: "h1" | "h2";
};

/**
 * The top of a record's page: the breadcrumb, the `h1`, a subtitle, and the
 * page's actions. A long title is cut to one line.
 */
export function PageHeader(props: PageHeaderProps) {
  const {
    breadcrumb,
    title,
    subtitle,
    actions,
    className,
    titleAs: Title = "h1",
  } = props;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        {breadcrumb}
        <Title
          className={cn("truncate", Title === "h1" ? "text-4xl" : "text-2xl")}
        >
          {title}
        </Title>
        {subtitle && (
          <div className="text-sm wrap-break-word text-muted-foreground">
            {subtitle}
          </div>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

type BreadcrumbProps = {
  /** The `nav`'s accessible name */
  label: TranslationKey;
  /** `BreadcrumbLink`s, ending with a `BreadcrumbPage` */
  children: ReactNode;
};

/** The trail to the current page, with a chevron between the crumbs. */
export function Breadcrumb(props: BreadcrumbProps) {
  const { label, children } = props;

  const { t } = useTranslation();
  const crumbs = Children.toArray(children);

  return (
    <nav
      aria-label={t(label)}
      className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground"
    >
      {crumbs.map((crumb, index) => (
        <Fragment key={isValidElement(crumb) ? crumb.key : index}>
          {index > 0 && (
            <ChevronRight
              className="size-4 shrink-0 rtl:rotate-180"
              aria-hidden
            />
          )}
          {crumb}
        </Fragment>
      ))}
    </nav>
  );
}

function BreadcrumbAnchor(props: ComponentProps<"a">) {
  const { className, ...rest } = props;

  return (
    <a
      {...rest}
      className={cn(
        "truncate hover:text-foreground hover:underline",
        className,
      )}
    />
  );
}

/** A parent page in a {@link Breadcrumb}; takes the router `Link`'s props. */
export const BreadcrumbLink = createLink(BreadcrumbAnchor);

/** The current page, which ends a {@link Breadcrumb} */
export function BreadcrumbPage(props: { children: ReactNode }) {
  return (
    <span aria-current="page" className="truncate">
      {props.children}
    </span>
  );
}
