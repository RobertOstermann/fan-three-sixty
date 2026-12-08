import type * as React from "react";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import { XIcon } from "lucide-react";

import { useTranslation } from "@/i18n/hooks";

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/50 data-closed:animate-out data-closed:duration-300 data-closed:fade-out-0 data-closed:fill-mode-forwards data-open:animate-in data-open:duration-500 data-open:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

function SheetContent({
  className,
  children,
  side = "right",
  ...props
}: SheetPrimitive.Popup.Props & {
  /** `left` and `right` are for left-to-right; right to left mirrors them */
  side?: "top" | "right" | "bottom" | "left";
}) {
  const { t, isRTL } = useTranslation();
  const physicalSide = isRTL
    ? side === "left"
      ? "right"
      : side === "right"
        ? "left"
        : side
    : side;

  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden rounded-xl border bg-background shadow-xl transition ease-in-out data-closed:animate-out data-closed:duration-300 data-open:animate-in data-open:duration-500",
          physicalSide === "right" &&
            "inset-y-2 right-2 w-[calc(75%-1rem)] data-closed:slide-out-to-right-[calc(100%+0.5rem)] data-open:slide-in-from-right-[calc(100%+0.5rem)] sm:max-w-sm",
          physicalSide === "left" &&
            "inset-y-2 left-2 w-[calc(75%-1rem)] data-closed:slide-out-to-left-[calc(100%+0.5rem)] data-open:slide-in-from-left-[calc(100%+0.5rem)] sm:max-w-sm",
          physicalSide === "top" &&
            "inset-x-2 top-2 h-auto data-closed:slide-out-to-top-[calc(100%+0.5rem)] data-open:slide-in-from-top-[calc(100%+0.5rem)]",
          physicalSide === "bottom" &&
            "inset-x-2 bottom-2 h-auto data-closed:slide-out-to-bottom-[calc(100%+0.5rem)] data-open:slide-in-from-bottom-[calc(100%+0.5rem)]",
          className,
        )}
        {...props}
      >
        {children}
        <SheetPrimitive.Close className="absolute inset-e-4 top-4 z-20 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
          <XIcon className="size-4" />
          <span className="sr-only">{t("text.close")}</span>
        </SheetPrimitive.Close>
      </SheetPrimitive.Popup>
    </SheetPortal>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "relative z-10 flex flex-col gap-1.5 border-b p-4 shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "relative z-10 mt-auto flex flex-col gap-2 border-t p-4 shadow-[0_-1px_2px_0_rgb(0_0_0/0.05)]",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-semibold text-foreground", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
};
