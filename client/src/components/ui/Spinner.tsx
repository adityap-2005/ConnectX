import { LoaderCircle } from "lucide-react";

export default function Spinner({ label = "Loading…" }: { label?: string }) {
    return (
        <span role="status" className="inline-flex items-center gap-2">
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
            {label}
        </span>
    );
}
