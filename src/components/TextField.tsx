import type { InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
    id: string;
    label: string;
    error?: string;
    hint?: string; // texto de ajuda embaixo do campo (some quando há erro)
};

export function TextField({ id, label, error, hint, ...inputProps }: TextFieldProps) {
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const describedBy = error ? errorId : hint ? hintId : undefined;

    return (
        <div>
        {/* htmlFor liga o rótulo ao campo: clicar no texto foca o input */}
        <label htmlFor={id} className="block text-sm font-medium text-ink">
            {label}
        </label>
        <input
            id={id}
            // avisam leitores de tela que o campo tem erro e onde está a mensagem
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`mt-1.5 w-full rounded-xl border bg-surface px-3.5 py-3 text-ink outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-3 focus:ring-primary/15
            ${error ? "border-danger" : "border-line"}`}
            {...inputProps}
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
