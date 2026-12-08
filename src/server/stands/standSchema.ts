import { z } from "zod";

import { tKey } from "@/i18n/constants";
import { FOOD_IMAGES } from "./foodImages";

/** The error message that tells forms the stand name is in use */
export const NAME_TAKEN = "stand_name_taken";

/** A stand as its create and edit form sends it, shared with the server. */
export const standSchema = z.object({
  name: z.string().trim().min(1, tKey("form.error.required")).max(60),
  isActive: z.boolean(),
  /** The owner's user id, or `""` for no owner */
  ownerId: z.string(),
});

/** What owners change about their stand; assigning owners is for admins */
export const standDetailsSchema = standSchema.omit({ ownerId: true });

export const menuItemSchema = z.object({
  image: z.enum(FOOD_IMAGES),
  name: z.string().trim().min(1, tKey("form.error.required")).max(60),
  /** In dollars; stored as cents */
  price: z
    .number(tKey("form.error.required"))
    .min(0.01, tKey("form.error.pattern"))
    .max(1000, tKey("form.error.pattern")),
});

export const staffSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email(tKey("form.error.pattern"))),
});
