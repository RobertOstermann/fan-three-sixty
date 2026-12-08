import { Image } from "@/components/images/Image";
import { useTranslation } from "@/i18n/hooks";
import type { ImagePath } from "@/types/image";

type Props = {
  className?: string;
};

export function Logo(props: Props) {
  const { className } = props;

  const { t } = useTranslation();

  const logoSrc: ImagePath = "/favicon-192x192.png";

  return (
    <Image src={logoSrc} alt={t("components.logo.alt")} className={className} />
  );
}
