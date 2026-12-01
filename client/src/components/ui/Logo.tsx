import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function Logo() {
    return (
        <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
                <MessageCircle size={24} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
                Connect<span className="text-primary">X</span>
            </span>
        </Link>
    );
}