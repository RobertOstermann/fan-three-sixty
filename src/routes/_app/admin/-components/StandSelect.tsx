import { useId } from "react";

import { Combobox } from "@/components/custom/Combobox";
import { Typography } from "@/components/custom/Typography";

type Props = {
  stands: { id: number; name: string }[];
  value: number;
  onChange: (standId: number) => void;
};

/** Picks whose orders the admin page shows, searchable by stand name */
export function StandSelect(props: Props) {
  const { stands, value, onChange } = props;

  const labelId = useId();

  return (
    <>
      <Typography
        id={labelId}
        className="sr-only"
        text="pages.admin.queue_stand"
      />
      <Combobox
        aria-labelledby={labelId}
        className="w-60"
        placeholder="pages.admin.queue_stand"
        items={stands.map((stand) => ({ value: stand.id, label: stand.name }))}
        value={value}
        onValueChange={onChange}
      />
    </>
  );
}
