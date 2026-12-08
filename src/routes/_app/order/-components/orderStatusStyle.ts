import { Check, ChefHat, PartyPopper, ReceiptText } from "lucide-react";

/** The icon each status shows */
export const STATUS_ICONS = {
  pending: ReceiptText,
  in_progress: ChefHat,
  ready: PartyPopper,
  completed: Check,
} as const;
