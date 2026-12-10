import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/src/lib/utils";

type BaseFieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelAction?: ReactNode;
  containerClassName?: string;
};

type TextFieldProps = BaseFieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id">;

/**
 * Accessible labeled text input with optional inline error and hint text.
 */
export function TextField({
  id,
  label,
  error,
  hint,
  labelAction,
  containerClassName,
  className,
  ...inputProps
}: TextFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy =
    [inputProps["aria-describedby"], hintId, errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={containerClassName}>
      {labelAction ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-sm font-medium">
            {label}
          </label>
          {labelAction}
        </div>
      ) : (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn("field-control placeholder-muted text-sm", className)}
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="text-muted mt-1 text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-accent mt-1.5 text-xs">
          Error: {error}
        </p>
      ) : null}
    </div>
  );
}

type TextAreaFieldProps = BaseFieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">;

/**
 * Accessible labeled textarea with optional inline error and hint text.
 */
export function TextAreaField({
  id,
  label,
  error,
  hint,
  labelAction,
  containerClassName,
  className,
  ...textareaProps
}: TextAreaFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy =
    [textareaProps["aria-describedby"], hintId, errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={containerClassName}>
      {labelAction ? (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-sm font-medium">
            {label}
          </label>
          {labelAction}
        </div>
      ) : (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
          {label}
        </label>
      )}
      <textarea
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn("field-control placeholder-muted text-sm", className)}
        {...textareaProps}
      />
      {hint ? (
        <p id={hintId} className="text-muted mt-1 text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-accent mt-1.5 text-xs">
          Error: {error}
        </p>
      ) : null}
    </div>
  );
}
