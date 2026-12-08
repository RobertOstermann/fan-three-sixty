import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { Home } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Typography } from "@/components/custom/Typography";
import { Logo } from "@/components/images/Logo";
import { Button } from "@/components/shadcn/ui/button";

/** Where each spilled kernel lands, from the tipped bucket */
const KERNELS = [
  { x: 28, y: 6, size: "size-4" },
  { x: 48, y: -4, size: "size-3" },
  { x: 62, y: 8, size: "size-4" },
  { x: 84, y: 4, size: "size-3" },
  { x: 100, y: 10, size: "size-2" },
];

type Props = {
  /** For a page with nothing around it, rather than one inside the sidebar */
  fullScreen?: boolean;
};

/** A missing page or record: a spilled bucket and a way home. */
export function NotFoundComponent({ fullScreen = false }: Props) {
  const reduceMotion = useReducedMotion();

  const Element = fullScreen ? "main" : "div";

  return (
    <Element
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12 text-center",
        fullScreen &&
          "min-h-svh bg-linear-to-b from-navy-100 via-transparent to-transparent dark:from-popcorn-300/20",
      )}
    >
      <div aria-hidden className="relative me-16 h-28 w-24">
        <motion.div
          initial={reduceMotion ? false : { rotate: 0 }}
          animate={{ rotate: 75 }}
          transition={{ type: "spring", stiffness: 90, damping: 8, delay: 0.3 }}
        >
          <Logo className="size-24 drop-shadow-xl" />
        </motion.div>
        {KERNELS.map((kernel, index) => (
          <motion.span
            key={kernel.x}
            className={cn(
              "absolute bottom-2 left-20 rounded-full bg-popcorn-300 shadow-sm",
              kernel.size,
            )}
            initial={
              reduceMotion ? false : { x: -40, y: -50, opacity: 0, scale: 0.4 }
            }
            animate={{ x: kernel.x, y: kernel.y, opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 120,
              damping: 12,
              delay: 0.6 + index * 0.08,
            }}
          />
        ))}
      </div>

      <div className="flex flex-col items-center gap-2">
        <p className="text-6xl font-bold tracking-tight text-cherry-500">404</p>
        <Typography
          as="h1"
          className="text-2xl font-semibold text-balance sm:text-3xl"
          text="pages.not_found.title"
        />
        <Typography
          as="p"
          className="max-w-md text-balance text-muted-foreground"
          text="pages.not_found.description"
        />
      </div>

      {/* Home sends signed-in people to their role's first page */}
      <Button size="lg" nativeButton={false} render={<Link to="/" />}>
        <Home aria-hidden />
        <Typography text="pages.not_found.home" />
      </Button>
    </Element>
  );
}
