import type { MutationStatus } from "@tanstack/react-query";
import { cn } from "cn";
import { motion } from "motion/react";

import { LoadingSpinner } from "@/components/custom/LoadingSpinner";
import { useTranslation } from "@/i18n/hooks";

type AnimatedStatusProps = {
  status: MutationStatus;
  className?: string;
};

export function AnimatedStatus({
  status,
  className = "",
}: AnimatedStatusProps) {
  const { t } = useTranslation();

  if (status === "idle") {
    return null;
  }

  // Announced, since the icons alone mean nothing to a screen reader
  const statusText = (
    <span role="status" className="sr-only">
      {t(`components.status.${status}`)}
    </span>
  );

  if (status === "pending") {
    return (
      <>
        <LoadingSpinner className="size-6 max-w-full stroke-3 text-current" />
        {statusText}
      </>
    );
  }

  return (
    <motion.div
      key={status}
      initial={{ scale: 0, opacity: 0 }}
      animate={status}
      variants={{
        success: { scale: 1, opacity: 1 },
        error: { scale: 1, opacity: 1 },
      }}
      transition={{
        type: "spring",
        stiffness: 75,
        damping: 10,
        duration: 1,
      }}
      className={cn("inline-flex items-center justify-center", className)}
    >
      <span aria-hidden className="font-semibold text-current">
        {status === "success" ? "✓" : "!"}
      </span>
      {statusText}
    </motion.div>
  );
}
