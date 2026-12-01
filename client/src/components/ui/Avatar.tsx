import type { Participant } from "../../types/chat.types";

const colors = {
    blue: "bg-blue-100 text-blue-800",
    rose: "bg-rose-100 text-rose-800",
    violet: "bg-violet-100 text-violet-800",
    teal: "bg-teal-100 text-teal-800",
    amber: "bg-amber-100 text-amber-800",
    indigo: "bg-indigo-100 text-indigo-800",
};

type AvatarProps = {
    name: string;
    color?: Participant["color"];
    className?: string;
};

export default function Avatar({ name, color = "blue", className = "size-10" }: AvatarProps) {
    const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

    return (
        <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${colors[color]} ${className}`}
        >
            {initials}
        </span>
    );
}
