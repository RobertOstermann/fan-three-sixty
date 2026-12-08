import type {
  ChartAxisLabelOptions,
  ChartAxisTickLabelOptions,
  ChartGuideLineStyle,
  ChartTheme,
} from "@tanstack/charts";
import {
  colorLegend,
  colorLegendItems,
  defineChart as defineTanstackChart,
} from "@tanstack/charts";

import { isRecord } from "@/types/utilities";
/**
 * The categorical colors, in order. This order (orchid, warning, aster, rose,
 * violet) passed the adjacent-pair color-vision checks in light and dark mode,
 * so it differs from the `--chart-*` token order. Five series at most: fold
 * extras into "Other" or split the chart rather than repeating a color.
 */
const SITE_PALETTE = [
  "var(--chart-1)",
  "var(--chart-5)",
  "var(--chart-2)",
  "var(--chart-4)",
  "var(--chart-3)",
] as const;

const SITE_THEME = {
  foreground: "var(--foreground)",
  muted: "var(--muted-foreground)",
  palette: SITE_PALETTE,
} as const satisfies Partial<ChartTheme>;

/**
 * Grid and axis lines in the `border` color. The library's defaults fade
 * `currentColor` instead, which leaves the dark-mode border token invisible.
 */
const SITE_LINE = {
  stroke: "var(--border)",
  strokeOpacity: 1,
  strokeWidth: 1,
} as const satisfies ChartGuideLineStyle;

const SITE_TICK_LABELS = {
  fontSize: 12,
  fontWeight: 400,
  opacity: 1,
} as const satisfies ChartAxisTickLabelOptions;

const SITE_AXIS_LABEL = {
  fontSize: 12,
  fontWeight: 500,
  fill: "var(--muted-foreground)",
  opacity: 1,
} as const satisfies Omit<ChartAxisLabelOptions, "text">;

type UnknownRecord = Record<string, unknown>;

/**
 * Fills in the site styling for one positional scale. Anything the chart sets
 * itself wins, and `false` (no grid, axis, line, or tick labels) is kept.
 *
 * @param scale The scale options, such as `scales.x`
 *
 * @returns The scale options with the site defaults filled in
 */
function withScaleDefaults(scale: UnknownRecord): UnknownRecord {
  const grid = scale.grid === true ? SITE_LINE : scale.grid;
  if (scale.axis === false) return { ...scale, grid };

  const axis = isRecord(scale.axis) ? scale.axis : {};
  const { line, tickLabels, label } = axis;

  return {
    ...scale,
    grid,
    axis: {
      ...axis,
      line: line === undefined || line === true ? SITE_LINE : line,
      tickLabels:
        tickLabels === false
          ? false
          : {
              ...SITE_TICK_LABELS,
              ...(isRecord(tickLabels) ? tickLabels : {}),
            },
      label:
        typeof label === "string"
          ? { ...SITE_AXIS_LABEL, text: label }
          : isRecord(label)
            ? { ...SITE_AXIS_LABEL, ...label }
            : label,
    },
  };
}

/**
 * Applies the site theme and axis styling to an object spec. Responsive
 * (function) specs pass through unchanged.
 *
 * @param spec The spec or definition given to `defineChart`
 *
 * @returns The spec with the site defaults filled in
 */
function withSiteDefaults(spec: unknown): unknown {
  if (!isRecord(spec) || !isRecord(spec.scales)) return spec;

  const scales = Object.fromEntries(
    Object.entries(spec.scales).map(([key, scale]) => [
      key,
      isRecord(scale) ? withScaleDefaults(scale) : scale,
    ]),
  );

  return {
    ...spec,
    scales,
    theme: { ...SITE_THEME, ...(isRecord(spec.theme) ? spec.theme : {}) },
  };
}

/**
 * The site's chart defaults, so chart text and lines match the rest of the app
 * instead of the library's 11px, opacity-faded defaults. Charts inherit the
 * site font (`--font-sans`) from their container.
 *
 * - Tick labels: `text-xs`, regular, `text-muted-foreground`
 * - Axis titles: `text-xs`, `font-medium`, `text-muted-foreground`
 * - Legend labels: `text-xs`, regular, `text-foreground`
 * - Grid and axis lines: the `border` color, like table and card borders
 * - Categorical colors: the `--chart-*` tokens in a color-vision-safe order
 *
 * Font sizes and weights must be set in the definition rather than in CSS: the
 * chart measures its labels with them for collision thinning and automatic
 * margins. The tooltip surface and the click focus outline are CSS variables
 * and selectors, so they live in `styles.css` (`.ts-chart-host`).
 */
export class TanstackCharts {
  /**
   * The categorical colors in their validated order, also the theme palette.
   * Use it for an explicit `scaleOrdinal` range when a series must keep its
   * color as others come and go.
   */
  static readonly palette = SITE_PALETTE;

  /**
   * `defineChart` from `@tanstack/charts` with the site styling as the
   * defaults: every grid and axis gets the site lines and typography, a string
   * axis `label` becomes the styled title, and the theme uses the site's color
   * tokens. Options the chart sets itself take precedence. Responsive
   * (function) specs aren't restyled.
   *
   * It keeps the library's overloads and type inference, so call it exactly
   * like `defineChart`. The casts only bridge this untyped implementation to
   * that signature; the spec's shape is unchanged.
   */
  static readonly defineChart = ((spec: unknown, options?: unknown) =>
    options === undefined
      ? defineTanstackChart(withSiteDefaults(spec) as never)
      : defineTanstackChart(
          withSiteDefaults(spec) as never,
          options as never,
        )) as unknown as typeof defineTanstackChart;

  /**
   * A categorical color legend below the chart, with the site's compact
   * `text-xs` items.
   *
   * @param options Overrides for `colorLegend`
   *
   * @returns The `color.legend` option
   */
  static colorLegend(options?: Parameters<typeof colorLegend>[0]) {
    return colorLegend({
      placement: "bottom",
      items: colorLegendItems({
        justify: "start",
        gap: 16,
        label: { fontSize: 12, fontWeight: 400, fill: "var(--foreground)" },
      }),
      ...options,
    });
  }
}
