import { useId, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    hideLabel?: boolean;
    leadingIcon?: ReactNode;
}

export default function Input({
    label,
    error,
    hideLabel = false,
    leadingIcon,
    type = "text",
    className = "",
    id,
    ...props
}: InputProps) {

    const generatedId = useId();
    const inputId = id ?? generatedId;

    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";

    const inputType = isPassword && showPassword
        ? "text"
        : type;

    return (
        <div className="flex flex-col gap-2">

            <label
                htmlFor={inputId}
                className={hideLabel ? "sr-only" : "text-sm font-medium"}
            >
                {label}
            </label>

            <div className="relative">
                {leadingIcon && (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-secondary">
                        {leadingIcon}
                    </span>
                )}

                <input
                    {...props}
                    id={inputId}
                    type={inputType}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    className={`
                        w-full rounded-xl border bg-surface
                        px-4 py-3 text-sm outline-none
                        transition-colors
                        placeholder:text-text-secondary
                        focus:border-primary
                        focus:ring-2 focus:ring-primary/10
                        ${error ? "border-red-500" : "border-border"}
                        ${isPassword ? "pr-12" : ""}
                        ${leadingIcon ? "pl-10" : ""}
                        ${className}
                    `}
                />

                {isPassword && (
                    <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary"
                    >
                        {showPassword
                            ? <EyeOff size={18} />
                            : <Eye size={18} />
                        }
                    </button>
                )}

            </div>

            {error && (
                <p
                    id={`${inputId}-error`}
                    className="text-sm text-red-500"
                >
                    {error}
                </p>
            )}

        </div>
    );
}
