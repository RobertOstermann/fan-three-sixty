import { cn } from "cn";

import { FoodImage } from "@/components/custom/FoodImage";
import { Typography } from "@/components/custom/Typography";
import { Label } from "@/components/shadcn/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import { radioCardVariants } from "@/components/tanstack/form/utilities/radioCardVariants";
import { useFieldContext } from "@/helper/tanstack/tanstackFormContext";
import type { FoodImage as FoodImageName } from "@/server/stands/foodImages";
import { FOOD_IMAGES } from "@/server/stands/foodImages";

/** Picks a menu item's picture. Render it inside a `form.AppField`. */
export function FoodImagePicker() {
  const field = useFieldContext<FoodImageName>();

  return (
    <div className="flex flex-col gap-2">
      <Typography
        id={`${field.name}-label`}
        className="ps-2 text-sm font-medium"
        text="pages.manage.menu.picture"
      />
      <RadioGroup
        aria-labelledby={`${field.name}-label`}
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value as FoodImageName)}
        className="grid grid-cols-3 gap-2 sm:grid-cols-4"
      >
        {FOOD_IMAGES.map((image) => (
          <Label
            key={image}
            htmlFor={`${field.name}-${image}`}
            className={cn(
              radioCardVariants(),
              "relative flex-col items-center gap-1 p-2 text-center text-xs has-data-checked:ring-2 has-data-checked:ring-primary",
            )}
          >
            <RadioGroupItem
              id={`${field.name}-${image}`}
              value={image}
              className="sr-only"
            />
            <FoodImage image={image} className="size-16" />
            <Typography text={`pages.manage.menu.pictures.${image}`} />
          </Label>
        ))}
      </RadioGroup>
    </div>
  );
}
