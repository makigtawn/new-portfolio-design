"use client";
import { useId } from "react";

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="text-sm">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field-control mt-2"
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const next = event.currentTarget.valueAsNumber;
          if (Number.isFinite(next))
            onChange(Math.min(max, Math.max(min, next)));
        }}
      />
    </div>
  );
}
export function ChoiceField<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: readonly T[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  const names: Record<string, string> = {
    sm: "Small",
    md: "Medium",
    lg: "Large",
    pill: "Rounded",
    hairline: "Fine",
    solid: "Strong",
    natural: "Original proportions",
    text: "Name only",
    logo: "Logo only",
    both: "Logo and name",
  };
  return (
    <div className="text-sm">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        className="field-control mt-2"
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {choices.map((choice) => (
          <option key={choice} value={choice}>
            {names[choice] ?? choice.charAt(0).toUpperCase() + choice.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}
export function ToggleField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={value}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
