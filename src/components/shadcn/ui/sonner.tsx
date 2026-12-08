import { cn } from "cn";
import type { ToasterProps } from "sonner";
import { Toaster as Sonner } from "sonner";

import { useTranslation } from "@/i18n/hooks";
import { usePersistStore } from "@/store/persistStore";

/**
 * Site palette colors for each toast type. The light theme uses a `-50`
 * background, `-300` border, warm text, and a `-500` icon (info uses orchid
 * text). The dark theme is derived from the same palette, like the rest of
 * `.dark` in `src/styles.css`.
 *
 * Sonner styles each type through `--{type}-bg`, `--{type}-border`, and
 * `--{type}-text`, so setting them on the toast restyles both the toast and its
 * close button.
 */
const typeClassNames = {
  info: cn(
    "[--info-bg:var(--color-orchid-50)] [--info-border:var(--color-orchid-300)] [--info-text:var(--color-orchid-700)] **:data-icon:text-orchid-500",
    "dark:[--info-bg:var(--color-orchid-950)] dark:[--info-border:var(--color-orchid-800)] dark:[--info-text:var(--color-orchid-100)] dark:**:data-icon:text-orchid-400",
  ),
  success: cn(
    "[--success-bg:var(--color-success-50)] [--success-border:var(--color-success-300)] [--success-text:var(--color-warm-700)] **:data-icon:text-success-500",
    "dark:[--success-bg:var(--color-success-950)] dark:[--success-border:var(--color-success-800)] dark:[--success-text:var(--color-warm-50)] dark:**:data-icon:text-success-400",
  ),
  warning: cn(
    "[--warning-bg:var(--color-warning-50)] [--warning-border:var(--color-warning-300)] [--warning-text:var(--color-warm-700)] **:data-icon:text-warning-500",
    "dark:[--warning-bg:var(--color-warning-950)] dark:[--warning-border:var(--color-warning-800)] dark:[--warning-text:var(--color-warm-50)] dark:**:data-icon:text-warning-400",
  ),
  error: cn(
    "[--error-bg:var(--color-error-50)] [--error-border:var(--color-error-300)] [--error-text:var(--color-warm-700)] **:data-icon:text-error-500",
    "dark:[--error-bg:var(--color-error-950)] dark:[--error-border:var(--color-error-800)] dark:[--error-text:var(--color-warm-50)] dark:**:data-icon:text-error-400",
  ),
} satisfies NonNullable<
  NonNullable<ToasterProps["toastOptions"]>["classNames"]
>;

const Toaster = ({ ...props }: ToasterProps) => {
  const theme = usePersistStore((state) => state.theme.theme);
  const { isRTL } = useTranslation();

  return (
    <Sonner
      theme={theme}
      dir={isRTL ? "rtl" : "ltr"}

      className="toaster group"
      richColors
      closeButton
      position="top-center"
      style={
        {
          // Plain and loading toasts use the popover colors.
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
      toastOptions={{
        ...props.toastOptions,
        classNames: {
          // Sonner's default is 13px; `!` beats its attribute selectors.
          toast: cn("text-sm!"),
          title: cn("text-base"),
          ...typeClassNames,
          ...props.toastOptions?.classNames,
        },
      }}
    />
  );
};

export { Toaster };
