import type { PropsWithChildren } from "react";
import { useEffect, useEffectEvent, useState } from "react";
import type { MutationStatus } from "@tanstack/react-query";
import { ms } from "convert";

import { Typography } from "@/components/custom/Typography";
import type { ButtonProps } from "@/components/shadcn/ui/button";
import { Button } from "@/components/shadcn/ui/button";
import type { TranslationKey } from "@/i18n/constants";

const STATUS_RESET_DELAY = ms("2s");

/** Translation keys of the text to show in place of the default status icons */
export type StatusText = {
  /** Shown while pending. Defaults to a spinner. */
  pending?: TranslationKey;
  /** Shown on success. Defaults to `✓`. */
  success?: TranslationKey;
  /** Shown on error. Defaults to `!`. */
  error?: TranslationKey;
};

export type StatusButtonProps = {
  /** The mutation status to show. Usually `mutation.status`. */
  status: MutationStatus | undefined;
  /**
   * Called when the status resets, 2 seconds after the `success` or `error`
   * state, with the status it reset from. Use it to reset the mutation (`() =>
   * mutation.reset()`).
   */
  onStatusReset?: (status: MutationStatus) => void;
  /**
   * Defaults to `true`. Tracks the status internally and returns to `idle` 2
   * seconds after the `success` or `error` state, even if `status` doesn't
   * change. Set to `false` to only follow `status`.
   */
  trackInternalStatus?: boolean;
  /** Text to show instead of the default status icons. */
  statusText?: StatusText;
} & ButtonProps;

/**
 * A button with mutation status feedback.
 *
 * - Shows a spinner while pending and `✓`/`!` on success/error, or the matching
 *   `statusText`.
 * - Is disabled while the status is not `idle`, so it can't be submitted twice.
 * - Returns to `idle` 2 seconds after success or error, and calls
 *   `onStatusReset`.
 */
export function StatusButton(props: PropsWithChildren<StatusButtonProps>) {
  const {
    status: mutationStatus,
    onStatusReset,
    trackInternalStatus = true,
    statusText,
    disabled,
    children,
    ...rest
  } = props;

  const status = useButtonStatus(
    mutationStatus,
    onStatusReset,
    trackInternalStatus,
  );

  const statusKey = status !== "idle" ? statusText?.[status] : undefined;

  return (
    <Button
      {...rest}
      status={status}
      statusContent={statusKey ? <Typography text={statusKey} /> : undefined}
      disabled={disabled || status !== "idle"}
    >
      {children}
    </Button>
  );
}

/**
 * Tracks a button's mutation status and resets it to `idle` 2 seconds after the
 * `success` or `error` state.
 *
 * The reset is cancelled when the status changes or the button unmounts, so a
 * reset from an earlier submit can't reset a newer one. `onStatusReset` is read
 * through an effect event, so an inline callback doesn't restart the timer.
 *
 * @param mutationStatus - The status to follow, usually `mutation.status`.
 * @param onStatusReset - Called with the previous status when it resets.
 * @param trackInternalStatus - Whether to return to `idle` without waiting for
 *   `mutationStatus` to change.
 *
 * @returns The status to show.
 */
function useButtonStatus(
  mutationStatus: MutationStatus | undefined,
  onStatusReset: ((status: MutationStatus) => void) | undefined,
  trackInternalStatus: boolean,
): MutationStatus {
  const [status, setStatus] = useState<MutationStatus>(
    mutationStatus ?? "idle",
  );

  const resetStatus = useEffectEvent((resetFrom: MutationStatus) => {
    if (trackInternalStatus) setStatus("idle");
    onStatusReset?.(resetFrom);
  });

  useEffect(() => {
    setStatus(mutationStatus ?? "idle");

    if (mutationStatus !== "success" && mutationStatus !== "error") return;

    // Cancel a pending reset if the status changes or the button unmounts.
    const timeout = setTimeout(
      () => resetStatus(mutationStatus),
      STATUS_RESET_DELAY,
    );

    return () => clearTimeout(timeout);
  }, [mutationStatus]);

  return status;
}
