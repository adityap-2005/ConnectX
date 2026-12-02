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
    color?: keyof typeof colors;
    className?: string;
};

export default function Avatar({ name, color, className = "size-10" }: AvatarProps) {
    const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

    const palette = Object.values(colors);
    const colorIndex = Array.from(name).reduce((sum, character) => sum + (character.codePointAt(0) ?? 0), 0);
    const style = color ? colors[color] : palette[colorIndex % palette.length];

    return (
        <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${style} ${className}`}
        >
            {initials}
        </span>
    );
}
