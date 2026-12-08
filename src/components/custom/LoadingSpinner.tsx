import { cn } from "cn";
import type { LucideProps } from "lucide-react";
import { Loader2Icon } from "lucide-react";

type Props = LucideProps;

export const LoadingSpinner = ({ className, ...props }: Props) => {
  return (
    <Loader2Icon
      className={cn("animate-spin animation-duration-[1.5s]", className)}
      {...props}
    />
  );
};
