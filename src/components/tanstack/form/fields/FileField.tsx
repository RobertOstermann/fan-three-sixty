import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { FileTextIcon, UploadIcon, XIcon } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { Utilities } from "@/helper/utilities";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  /** The file types to offer, as in the input's `accept` attribute */
  accept?: string;
  /** Shown under the drop zone, e.g. the accepted types and size limit */
  description?: TranslationKey;
} & FieldWrapperProps;

/**
 * A single file picker: a drop zone that opens the file dialog on click, or
 * takes a dropped file. Once a file is chosen it shows the file's name and
 * size, with buttons to replace or remove it. The field holds the chosen
 * `File`, or `null` when none is chosen. Validate type and size in the form's
 * schema; `accept` only filters the browser's file dialog.
 */
export function FileField(props: Props) {
  const { accept, description, hasError = false } = props;

  const { t, language } = useTranslation();
  const { field, ids, formError } = useFieldControlProps<File | null>(hasError);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const file = field.state.value;

  // A file input can't be controlled, so clear it by hand when the field is
  // reset, or picking the same file again wouldn't fire `change`.
  useEffect(() => {
    if (!file && inputRef.current) {
      inputRef.current.value = "";
    }
  }, [file]);

  const choose = (next: File | null) => {
    field.handleChange(next);
    field.handleBlur();
  };

  const openDialog = () => inputRef.current?.click();

  return (
    <FieldWrapper {...getWrapperProps(props)}>
      {/* Kept in the DOM so the label and the drop zone can open it */}
      <input
        ref={inputRef}
        id={ids.id}
        aria-describedby={ids.errorId}
        name={field.name}
        type="file"
        accept={accept}
        tabIndex={-1}
        className="sr-only"
        onChange={(e) => choose(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div
          className={cn(
            "flex items-center gap-3 rounded-md border bg-input-background p-3 shadow-xs",
            formError && "border-destructive",
          )}
        >
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <FileTextIcon className="size-5" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium" title={file.name}>
              {file.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatFileSize(file.size, language)}
            </span>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={openDialog}>
            {t("components.form.file.replace")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground"
            aria-label={t("components.form.file.remove")}
            onClick={() => choose(null)}
          >
            <XIcon className="size-4" />
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          aria-invalid={formError}
          className={cn(
            "h-auto w-full flex-col gap-1 border-dashed py-6 font-normal whitespace-normal",
            isDragging && "border-primary bg-accent",
            formError && "border-destructive",
          )}
          onClick={openDialog}
          onBlur={field.handleBlur}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer.files[0];
            if (dropped) choose(dropped);
          }}
        >
          <UploadIcon className="mb-1 size-5 text-muted-foreground" />
          <span className="text-sm">
            <span className="font-medium text-primary">
              {t("components.form.file.choose")}
            </span>{" "}
            {t("components.form.file.drag")}
          </span>
          {description && (
            <span className="text-xs text-muted-foreground">
              {t(description)}
            </span>
          )}
        </Button>
      )}
    </FieldWrapper>
  );
}

/** The size in KB or MB, formatted for the current language. */
function formatFileSize(bytes: number, language: string) {
  const isMegabytes = bytes >= 1024 * 1024;
  const value = isMegabytes ? bytes / (1024 * 1024) : bytes / 1024;

  return Utilities.formatNumber(value, language, {
    style: "unit",
    unit: isMegabytes ? "megabyte" : "kilobyte",
    maximumFractionDigits: 1,
  });
}
