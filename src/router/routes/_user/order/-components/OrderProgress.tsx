import { useId } from "react";
import { cn } from "cn";
import { Check } from "lucide-react";

import { STATUS_ICONS } from "@/router/routes/_user/order/-components/orderStatusStyle";

import { Typography } from "@/components/custom/Typography";
import type { OrderStatus } from "@/server/orders/orderStatus";
import { OPEN_STATUSES, ORDER_STATUSES } from "@/server/orders/orderStatus";

/** The steps an order goes through, with the one it is on picked out */
export function OrderProgress(props: { status: OrderStatus }) {
  const { status } = props;

  // Unique, since each current order has its own progress
  const labelId = useId();
  const reached = ORDER_STATUSES.indexOf(status);
  // A picked up order has been through every step
  const ready = status === "ready" || status === "completed";

  return (
    <>
      <Typography
        id={labelId}
        className="sr-only"
        text="pages.order.progress"
      />
      <ol aria-labelledby={labelId} className="isolate grid w-full grid-cols-3">
        {OPEN_STATUSES.map((step, index) => {
          const done = ready || index < reached;
          const current = !ready && index === reached;
          const Icon = done ? Check : STATUS_ICONS[step];

          return (
            <li
              key={step}
              className="relative flex flex-col items-center gap-2 text-center text-xs sm:text-sm"
              aria-current={index === reached ? "step" : undefined}
            >
              {/* The line from the step before */}
              {index > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-e-1/2 top-4.5 h-1 w-full",
                    index > reached
                      ? "bg-border"
                      : ready
                        ? "bg-success"
                        : "bg-primary",
                  )}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex size-10 items-center justify-center rounded-full border-2",
                  done && !ready && "border-primary bg-primary",
                  done && !ready && "text-primary-foreground",
                  ready && "border-success bg-success text-navy-900",
                  current && "border-primary bg-card text-foreground",
                  !done && !current && "bg-card text-muted-foreground",
                )}
              >
                <Icon className="size-5" />
              </span>
              <span
                className={cn(
                  index === reached ? "font-semibold" : "text-muted-foreground",
                )}
              >
                <Typography text={`pages.order.status.${step}`} />
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
