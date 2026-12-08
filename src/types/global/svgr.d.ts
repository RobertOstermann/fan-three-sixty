declare module "*.svg" {
  import type * as React from "react";

  export const Svg: React.FunctionComponent<
    React.SVGProps<SVGSVGElement> & { title?: string }
  >;
}
