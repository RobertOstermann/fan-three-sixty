import { z } from "zod";

/** A database id */
export const idSchema = z.number().int().positive();

/** An id in a route's path. Anything else reads as `0`, for a not found page */
export const idParamSchema = z.coerce.number().int().positive().catch(0);
