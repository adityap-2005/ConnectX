import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
            <h1 className="text-7xl font-bold text-primary">
                404
            </h1>

            <p className="text-text-secondary">
                Page not found
            </p>

            <Link to="/" className="text-primary">
                Back to home
            </Link>
        </main>
    );
}