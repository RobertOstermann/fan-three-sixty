import { useEffect, useRef } from "react";
import { toast as sonnerToast } from "sonner";

import { useTranslation } from "@/i18n/hooks";
import type { Toast } from "@/store/local/toast/toastStore";
import { useToasts } from "@/store/local/toast/useToasts";

const DEFAULT_DURATION = 5000;

const showByVariant = {
  default: sonnerToast.info,
  success: sonnerToast.success,
  warning: sonnerToast.warning,
  error: sonnerToast.error,
} satisfies Record<NonNullable<Toast["variant"]>, typeof sonnerToast.info>;

/**
 * Renders toasts queued in the local store (`toast.queue`) with sonner. Render
 * once next to the `Toaster`.
 */
export function ToastQueue() {
  const { t } = useTranslation();
  const { toasts, internalRemove } = useToasts();
  const shownIds = useRef(new Set<string>());

  useEffect(() => {
    for (const item of toasts) {
      if (item.dismissNow) {
        sonnerToast.dismiss(item.id);
        continue;
      }

      if (shownIds.current.has(item.id)) continue;
      shownIds.current.add(item.id);

      const remove = () => {
        shownIds.current.delete(item.id);
        internalRemove(item.id);
      };

      showByVariant[item.variant ?? "error"](t(item.text, item.textOptions), {
        id: item.id,
        description: item.description
          ? t(item.description, item.textOptions)
          : undefined,
        action: item.action && {
          label: t(item.action.label),
          onClick: item.action.onClick,
        },
        duration: item.isPersistent
          ? Infinity
          : (item.duration ?? DEFAULT_DURATION),
        onDismiss: remove,
        onAutoClose: remove,
      });
    }
  }, [internalRemove, t, toasts]);

  return null;
}
