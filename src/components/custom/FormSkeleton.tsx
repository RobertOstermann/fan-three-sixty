import { Skeleton } from "@/components/shadcn/ui/skeleton";

type Props = {
  /**
   * How many field-height rows to show
   *
   * @default 4
   */
  rows?: number;
  /** Ends with a taller block, for a form whose last part is a list or table */
  tall?: boolean;
};

/** Stands in for a form while the data it's seeded with loads. */
export function FormSkeleton(props: Props) {
  const { rows = 4, tall = false } = props;

  return (
    <div className="flex flex-col gap-4 p-4">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-9 w-full" />
      ))}
      {tall && <Skeleton className="h-32 w-full" />}
    </div>
  );
}
