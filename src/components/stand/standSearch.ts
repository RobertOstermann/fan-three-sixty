import { z } from "zod";

export const STAND_TABS = ["menu", "staff"] as const;

/** A stand page's URL state. Loose, so the tables' own params pass through */
export const standSearchSchema = z.looseObject({
  tab: z.enum(STAND_TABS).optional().catch(undefined),
  /** The open sheet: the stand's details, a new record, or a menu item's id */
  open: z
    .union([z.enum(["details", "new"]), z.number().int().positive()])
    .optional()
    .catch(undefined),
});

export type StandSearch = z.infer<typeof standSearchSchema>;
