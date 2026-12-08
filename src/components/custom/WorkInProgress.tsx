import { Hammer } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Logo } from "@/components/images/Logo";
import { Badge } from "@/components/shadcn/ui/badge";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { useTranslation } from "@/i18n/hooks";

/** Where each kernel flies from the bucket, and when */
const KERNELS = [
  { x: -90, y: -50, delay: 0 },
  { x: -50, y: -90, delay: 0.5 },
  { x: 5, y: -105, delay: 1.1 },
  { x: 55, y: -85, delay: 0.25 },
  { x: 95, y: -45, delay: 0.8 },
];

type Props = {
  page: "admin" | "manage" | "queue" | "order";
};

/** Stands in for a page that is not built yet, listing what it will do. */
export function WorkInProgress({ page }: Props) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <Card className="mx-auto max-w-lg overflow-hidden bg-linear-to-b from-navy-100 to-transparent dark:from-popcorn-300/20">
      <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="relative mt-20">
          {!reduceMotion &&
            KERNELS.map((kernel) => (
              <motion.span
                key={kernel.delay}
                aria-hidden
                className="absolute top-4 left-10 size-4 rounded-full bg-popcorn-300 shadow-sm"
                animate={{
                  x: [0, kernel.x],
                  y: [0, kernel.y, kernel.y + 40],
                  opacity: [0, 1, 0],
                  scale: [0.4, 1.2, 0.8],
                }}
                transition={{
                  duration: 1.6,
                  delay: kernel.delay,
                  repeat: Infinity,
                  repeatDelay: 0.4,
                }}
              />
            ))}
          <motion.div
            className="relative"
            animate={reduceMotion ? undefined : { rotate: [-4, 4, -4] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            <Logo className="size-24" />
          </motion.div>
        </div>

        <Badge variant="secondary">
          <Hammer aria-hidden />
          {t("components.work_in_progress.badge")}
        </Badge>
        <h1 className="text-2xl font-semibold">{t(`pages.${page}.title`)}</h1>
        <p className="text-muted-foreground">
          {t(`pages.${page}.description`)}
        </p>
      </CardContent>
    </Card>
  );
}
