import { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { cn } from "cn";

import { AnimatedStatus } from "@/components/custom/AnimatedStatus";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-all duration-500 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-error-700 dark:hover:bg-error-700/80 dark:focus-visible:ring-destructive/40",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        input:
          "border border-input bg-input-background text-sm font-medium shadow-xs active:scale-100 disabled:cursor-not-allowed data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 dark:hover:bg-input/50",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
      status: {
        idle: "hover:cursor-pointer",
        pending: "pointer-events-none opacity-50 duration-250",
        success:
          "pointer-events-none duration-250 disabled:opacity-100 has-[svg]:text-2xl",
        error:
          "pointer-events-none duration-250 disabled:opacity-100 has-[svg]:text-2xl",
      },
    },
    compoundVariants: [
      {
        variant: ["default"],
        status: "success",
        class: "bg-success dark:bg-success",
      },
      {
        variant: ["default"],
        status: "error",
        class: "bg-destructive/50 dark:bg-destructive/50",
      },
      {
        variant: ["destructive"],
        status: "success",
        class: "bg-success dark:bg-success",
      },
      {
        variant: ["outline", "ghost", "input"],
        status: "success",
        class: "border-success text-success dark:border-success",
      },
      {
        variant: ["outline", "ghost", "input"],
        status: "error",
        class: "border-destructive text-destructive dark:border-destructive",
      },
      {
        variant: ["secondary"],
        status: "success",
        class: "bg-success/30 dark:bg-success/30",
      },
      {
        variant: ["secondary"],
        status: "error",
        class: "bg-destructive/30 dark:bg-destructive/30",
      },
      {
        variant: ["link"],
        status: "success",
        class: "text-success",
      },
      {
        variant: ["link"],
        status: "error",
        class: "text-destructive",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /**
     * Shown in place of the status icon while `status` is not `idle`. Set by
     * `StatusButton`'s `statusText`.
     */
    statusContent?: React.ReactNode;
  };

function Button({
  className,
  variant,
  size,
  status = "idle",
  statusContent,
  children,
  ...props
}: ButtonProps) {
  const statusElement = (
    <>
      <div className={cn("relative flex items-center justify-center")}>
        <div
          className={cn(
            "flex items-center gap-2",
            status !== "idle" && "invisible",
          )}
        >
          {children}
        </div>

        {status !== "idle" && (
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              !statusContent && "text-2xl",
            )}
          >
            {statusContent ?? <AnimatedStatus status={status ?? "idle"} />}
          </div>
        )}
      </div>
    </>
  );

  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, status, className }))}
      {...props}
    >
      {status === "idle" ? children : statusElement}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
