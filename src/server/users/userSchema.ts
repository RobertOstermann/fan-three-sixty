import { z } from "zod";

import { tKey } from "@/i18n/constants";

/** What people change about themselves, shared with the server. */
export const profileSchema = z.object({
  name: z.string().trim().min(1, tKey("form.error.required")).max(60),
});

export const STAND_ROLES = ["none", "owner", "staff"] as const;

/** A person's roles, as the admin's form sends them. */
export const userRoleSchema = z
  .object({
    isAdmin: z.boolean(),
    standRole: z.enum(STAND_ROLES),
    /** `0` for no stand */
    standId: z.number().int().min(0),
  })
  .refine((value) => value.standRole === "none" || value.standId > 0, {
    path: ["standId"],
    message: tKey("form.error.required"),
  });
