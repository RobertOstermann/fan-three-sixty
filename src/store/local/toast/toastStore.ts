import type { TranslationKey } from "@/i18n/constants";
import type { StoreStateCreate } from "@/store/localStore";
import type { OmitStrict, PartialBy } from "@/types/utilities";

export type Toast = {
  /** The id of the toast. This should be unique among toasts. */
  id: string;
  /** The text to translate. */
  text: TranslationKey;
  /** Secondary text to translate, shown under `text`. */
  description?: TranslationKey;
  /** Values for the placeholders in `text` and `description`. */
  textOptions?: Record<string, string | number>;
  /** A button in the toast, such as Undo. Clicking it dismisses the toast. */
  action?: { label: TranslationKey; onClick: () => void };
  /** The toast style. Defaults to `"error"`. */
  variant?: "default" | "success" | "warning" | "error";
  /** The duration the toast persists on the screen. Defaults to 5 seconds. */
  duration?: number;
  /** Determines if the toast should dismiss after the duration is complete. */
  isPersistent?: boolean;
  /** Ignore remaining duration/persistence and dismiss. */
  dismissNow?: boolean;
};

type ToastPayload = PartialBy<OmitStrict<Toast, "dismissNow">, "id">;

export type ToastState = {
  toast: {
    toasts: Toast[];
    queue: (toast: ToastPayload) => void;
    dismiss: (id: string) => void;
    internalRemove: (id: string) => void;
    clearAll: () => void;
  };
};

export const toastStore: StoreStateCreate<ToastState> = (set) => ({
  toast: {
    toasts: [],
    queue: (toast) => {
      set((state) => {
        // Do not allow duplicate toasts.
        if (state.toast.toasts.some((x) => x.id === toast.id)) {
          return;
        }

        const newToast = {
          id: crypto.randomUUID(),
          ...toast,
        };

        state.toast.toasts.push(newToast);
      });
    },
    dismiss: (id) => {
      set((state) => {
        const toast = state.toast.toasts.find((x) => x.id === id);
        if (!toast) return;

        toast.dismissNow = true;
      });
    },
    internalRemove: (id) => {
      set((state) => {
        state.toast.toasts = state.toast.toasts.filter((x) => x.id !== id);
      });
    },
    clearAll: () => {
      set((state) => {
        state.toast.toasts = [];
      });
    },
  },
});
