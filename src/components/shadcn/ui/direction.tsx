import type * as React from "react";
import { DirectionProvider as DirectionPrimitive } from "@base-ui/react/direction-provider";

/**
 * Tells Base UI components the text direction, so keyboard navigation and
 * logical popup sides (`inline-start`/`inline-end`) follow it.
 */
function DirectionProvider({
  ...props
}: React.ComponentProps<typeof DirectionPrimitive>) {
  return <DirectionPrimitive {...props} />;
}

export { DirectionProvider };
