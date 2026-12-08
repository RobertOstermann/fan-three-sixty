import type { ImagePath } from "@/types/image";

type Props = {
  src: ImagePath;
} & Omit<React.ComponentProps<"img">, "src">;

export function Image(props: Props) {
  const { src, ...rest } = props;

  // eslint-disable-next-line react/forbid-elements
  return <img src={src} {...rest} />;
}
