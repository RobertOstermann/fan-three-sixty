import type {
  ChartPoint,
  ChartValue,
  DomChartDefinition,
} from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react";
import { cn } from "cn";
import type { TOptions } from "i18next";

import type { DataCardHeaderOptions } from "@/components/custom/DataCardHeader";
import { DataCardHeader } from "@/components/custom/DataCardHeader";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

/** The plot height, including the legend, when none is given */
const DEFAULT_CHART_HEIGHT = 320;

type Props<TDatum, TXValue extends ChartValue, TYValue extends ChartValue> = {
  /** The card header. Leave it out for a chart with no title row */
  header?: DataCardHeaderOptions;
  /**
   * The chart, from `TanstackCharts.defineChart`. Leave it out to show the
   * empty state instead.
   */
  definition?: DomChartDefinition<TDatum, TXValue, TYValue>;
  /** The chart's accessible name */
  ariaLabel: TranslationKey;
  /** Interpolation values for `ariaLabel` */
  ariaLabelOptions?: TOptions;
  /** A longer accessible description of the chart */
  ariaDescription?: TranslationKey;
  /** Shown in place of the chart when there is no `definition` */
  empty?: TranslationKey;
  /** The chart height in pixels, legend included. Defaults to 320 */
  height?: number;
  /**
   * Called with the point the pointer or keyboard focuses, and `null` when
   * focus leaves, e.g. to highlight the point's row in a table
   */
  onFocusChange?: (point: ChartPoint<TDatum, TXValue, TYValue> | null) => void;
  className?: string;
};

/**
 * A chart in a card, the chart counterpart to `DataTable`. It owns the card,
 * the translated header, the empty state, and the chart sizing; the chart's
 * marks and scales stay in the `definition`, built with
 * `TanstackCharts.defineChart` for the site styling.
 *
 * The empty state takes the chart's height, so the page doesn't shift when data
 * appears.
 */
export function DataChart<
  TDatum,
  TXValue extends ChartValue = ChartValue,
  TYValue extends ChartValue = ChartValue,
>(props: Props<TDatum, TXValue, TYValue>) {
  const {
    header,
    definition,
    ariaLabel,
    ariaLabelOptions,
    ariaDescription,
    empty = "components.chart.no_data",
    height = DEFAULT_CHART_HEIGHT,
    onFocusChange,
    className,
  } = props;

  const { t } = useTranslation();

  return (
    <Card className={className}>
      {header && <DataCardHeader header={header} />}
      <CardContent>
        {definition ? (
          <Chart
            definition={definition}
            height={height}
            className="text-foreground"
            ariaLabel={t(ariaLabel, ariaLabelOptions)}
            ariaDescription={ariaDescription ? t(ariaDescription) : undefined}
            onFocusChange={onFocusChange}
          />
        ) : (
          <p
            className="flex items-center justify-center text-center text-muted-foreground"
            style={{ height }}
          >
            {t(empty)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

type SkeletonProps = {
  /** The chart height the skeleton stands in for. Defaults to 320 */
  height?: number;
  /**
   * The header the card will have: `"description"` (title and description),
   * `"title"`, or `false` for none. Defaults to `"description"`
   */
  header?: "description" | "title" | false;
  className?: string;
};

/**
 * The card's height around the chart, in rem: `py-4` padding, plus the title
 * row and its `gap-4`, plus the description line
 */
const CARD_CHROME_REM = { none: 2, title: 5.25, description: 6.5 } as const;

/** A placeholder the size of a `DataChart` card, for pending components */
export function DataChartSkeleton(props: SkeletonProps) {
  const {
    height = DEFAULT_CHART_HEIGHT,
    header = "description",
    className,
  } = props;

  const chrome = CARD_CHROME_REM[header === false ? "none" : header];

  return (
    <Skeleton
      className={cn("w-full rounded-xl", className)}
      style={{ height: `calc(${height}px + ${chrome}rem)` }}
    />
  );
}
