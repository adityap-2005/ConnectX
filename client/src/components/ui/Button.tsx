import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    isLoading?: boolean;
    variant?: "primary" | "secondary";
}

export default function Button({
    children,
    isLoading = false,
    variant = "primary",
    disabled,
    className = "",
    type = "button",
    ...props
}: ButtonProps) {

    const variants = {
        primary: "bg-primary text-white hover:bg-primary-hover",
        secondary: "border border-border bg-surface hover:bg-background"
    };

    return (
        <button
            {...props}
            type={type}
            disabled={disabled || isLoading}
            className={`
                flex items-center justify-center gap-2
                rounded-xl px-5 py-3
                text-sm font-semibold
                transition-colors
                disabled:cursor-not-allowed
                disabled:opacity-60
                ${variants[variant]}
                ${className}
            `}
        >
            {isLoading && (
                <LoaderCircle size={18} className="animate-spin" />
            )}

            {children}
        </button>
    );
}