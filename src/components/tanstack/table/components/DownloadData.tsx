import { useState } from "react";
import type { MutationStatus } from "@tanstack/react-query";
import type { RowData, Table } from "@tanstack/react-table";
import { Download } from "lucide-react";

import { StatusButton } from "@/components/custom/button/StatusButton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/ui/tooltip";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import { TanstackTable } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";

type Props<TData extends RowData> = {
  table: Table<DataTableFeatures, TData>;
  filename: string;
};

export function DownloadData<TData extends RowData>(props: Props<TData>) {
  const { table, filename } = props;

  const { t } = useTranslation();

  const [downloadStatus, setDownloadStatus] = useState<MutationStatus>("idle");

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <StatusButton
            variant="outline"
            size="icon"
            aria-label={t("components.table.download")}
            status={downloadStatus}
            onStatusReset={() => setDownloadStatus("idle")}
            onClick={() => {
              setDownloadStatus("pending");
              TanstackTable.exportToCSV(table, filename);
              setDownloadStatus("success");
            }}
          />
        }
      >
        <Download className="size-4" />
      </TooltipTrigger>
      <TooltipContent>
        <p>{t("components.table.download")}</p>
      </TooltipContent>
    </Tooltip>
  );
}
