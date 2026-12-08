import { Skeleton } from "@/components/shadcn/ui/skeleton";

export function DataTableSkeleton() {
  return (
    <Skeleton className="h-[calc(var(--table-height)+10rem)] w-full rounded-md" />
  );
}
