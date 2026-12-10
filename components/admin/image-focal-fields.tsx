"use client";
import type { z } from "zod";
import type { imageSchema } from "@/src/lib/content/schema";
import { NumberField } from "./appearance-fields";
type Image = z.infer<typeof imageSchema>;
export function ImageFocalFields({
  image,
  label,
  onChange,
}: {
  image: Image;
  label: string;
  onChange: (image: Image) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["focalX", "focalY"] as const).map((key) => (
        <NumberField
          key={key}
          label={`${label} ${key === "focalX" ? "horizontal" : "vertical"} focal point`}
          min={0}
          max={1}
          step={0.05}
          value={image[key] ?? 0.5}
          onChange={(value) => onChange({ ...image, [key]: value })}
        />
      ))}
    </div>
  );
}
