import type { StatusButtonProps } from "@/components/custom/button/StatusButton";
import { StatusButton } from "@/components/custom/button/StatusButton";
import { useFormContext } from "@/helper/tanstack/tanstackFormContext";
import { useTranslation } from "@/i18n/hooks";

export function SubmitButton(props: StatusButtonProps) {
  const {
    children,
    status: mutationStatus,
    onStatusReset,
    disabled,
    ...rest
  } = props;

  const { t } = useTranslation();

  const form = useFormContext();

  return (
    <form.Subscribe
      selector={(state) => [state.canSubmit]}
      children={([canSubmit]) => (
        <StatusButton
          size="lg"
          {...rest}
          type="submit"
          status={mutationStatus}
          onStatusReset={onStatusReset}
          disabled={!canSubmit || disabled}
        >
          {children ?? t("components.form.submit")}
        </StatusButton>
      )}
    />
  );
}
