// https://wds-shadcn-registry.netlify.app/components/password-input/
import type { ComponentProps } from "react";
import { useState } from "react";
import { cn } from "cn";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import { Input } from "@/components/shadcn/ui/input";
import { useTranslation } from "@/i18n/hooks";

export function PasswordInput({
  className,
  ...props
}: Omit<ComponentProps<typeof Input>, "type">) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const Icon = showPassword ? EyeOffIcon : EyeIcon;

  return (
    <div className="relative">
      <Input
        {...props}
        type={showPassword ? "text" : "password"}
        className={cn("pe-9", className)}
      />
      <Button
        variant="ghost"
        size="icon"
        type="button"
        className="absolute inset-y-1/2 inset-e-1 size-7 -translate-y-1/2"
        onClick={() => setShowPassword((p) => !p)}
      >
        <Icon className="size-5" />
        <span className="sr-only">
          {t(
            showPassword
              ? "components.input.password.hide"
              : "components.input.password.show",
          )}
        </span>
      </Button>
    </div>
  );
}
