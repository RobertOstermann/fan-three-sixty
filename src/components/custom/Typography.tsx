import { Trans } from "react-i18next";
import type {
  DefaultNamespace,
  InterpolationMap,
  TFunctionReturn,
  TOptions,
} from "i18next";

import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import type { OmitStrict } from "@/types/utilities";

type Element =
  | "span"
  | "p"
  | "div"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "strong"
  | "small";

type TypographyProps<
  Key extends TranslationKey = TranslationKey,
  TOpt extends TOptions = TOptions,
> = {
  /** The translation key of the text to show. */
  text: Key;
  /** Optional variables for interpolation in the translated text. */
  textOptions?: TOpt &
    InterpolationMap<TFunctionReturn<DefaultNamespace, Key, TOpt>>;
  /** Optional rich text components for translation tags like `<bold>`. */
  richTextComponents?: Record<string, React.ReactElement>;
  /**
   * Text to show when `text` has no translation, such as a raw name from the
   * API whose key may not exist.
   */
  fallback?: string;
  /**
   * The element to render.
   *
   * @default "span"
   */
  as?: Element;
} & OmitStrict<React.HTMLAttributes<HTMLElement>, "children">;

/**
 * Translates `text` and renders it, so components can show translated text
 * without calling `useTranslation` themselves. Supports interpolation through
 * `textOptions`, rich text tags (`<bold>`, `<underline>`, or custom
 * `richTextComponents`), and fallback text through `fallback`.
 *
 * @example
 *   <Button>
 *     <Typography text="text.save" />
 *   </Button>;
 *   <Typography as="p" text="pages.x.count" textOptions={{ count: 3 }} />;
 */
export function Typography<
  Key extends TranslationKey = TranslationKey,
  TOpt extends TOptions = TOptions,
>(props: TypographyProps<Key, TOpt>) {
  const {
    text,
    textOptions,
    richTextComponents,
    fallback,
    as: Component = "span",
    className,
    ...rest
  } = props;

  // Keyed by language so the memoized `Trans` re-renders on a language change
  const { i18n, language } = useTranslation();

  return (
    <Component className={className} {...rest}>
      {/* Any narrower key type is too complex for TypeScript to compare */}
      <Trans<any>
        key={language}
        i18n={i18n}
        i18nKey={text}
        defaults={fallback}
        tOptions={{ ...textOptions, context: undefined }}
        components={{
          bold: <strong className="font-bold" />,
          underline: <span className="underline" />,
          ...richTextComponents,
        }}
      />
    </Component>
  );
}
