import type { TextareaHTMLAttributes } from "react";

type TextAreaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "maxLength"> & {
    id: string;
    label: string;
    value: string;
    maxLength: number;
    error?: string;
    hint?: string;
};

// Campo de várias linhas com contador ("230/500"), no mesmo visual do TextField
export function TextAreaField({ id, label, value, maxLength, error, hint, ...props }: TextAreaFieldProps) {
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const describedBy = error ? errorId : hint ? hintId : undefined;

    return (
        <div>
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="block text-sm font-medium text-ink">
                    {label}
                </label>
                {/* aria-hidden: o leitor de tela já sabe do limite pelo maxLength */}
                <span aria-hidden="true" className="text-xs text-muted tabular-nums">
                    {value.length}/{maxLength}
                </span>
            </div>
            <textarea
                id={id}
                value={value}
                maxLength={maxLength}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={`mt-1.5 w-full resize-y rounded-xl border bg-surface px-3.5 py-3 text-ink outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-3 focus:ring-primary/15
                ${error ? "border-danger" : "border-line"}`}
                {...props}
            />
            {error ? (
                <p id={errorId} className="mt-1.5 text-sm text-danger">
                    {error}
                </p>
            ) : (
                hint && (
                    <p id={hintId} className="mt-1.5 text-sm text-muted">
                        {hint}
                    </p>
                )
            )}
        </div>
    );
}
