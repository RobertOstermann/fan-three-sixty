import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";

import { Input } from "@/components/shadcn/ui/input";

type Props = {
  /** Milliseconds to wait after the last keystroke. @default 500 */
  debounce?: number;
  onChange: (value: string) => void;
  value: string;
} & Omit<React.ComponentProps<"input">, "onChange" | "value">;

/**
 * An input that calls `onChange` once typing pauses. It follows `value` when it
 * changes from outside, such as a table filter cleared by going back.
 */
export function DebouncedInput(props: Props) {
  const { debounce = 500, onChange, value, ...rest } = props;

  const [draft, setDraft] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);
  const [lastSent, setLastSent] = useState(value);

  const send = useDebouncedCallback((next: string) => {
    setLastSent(next);
    onChange(next);
  }, debounce);

  // A value we sent coming back would undo keystrokes typed since, so only
  // other changes replace the text.
  if (value !== previousValue) {
    setPreviousValue(value);
    if (value !== lastSent) {
      send.cancel();
      setDraft(value);
      setLastSent(value);
    }
  }

  return (
    <Input
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
        send(event.target.value);
      }}
      {...rest}
    />
  );
}
