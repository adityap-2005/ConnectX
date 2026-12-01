import { Link } from "react-router-dom";

export default function Landing() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-6">
            <h1 className="text-5xl font-extrabold">
                Connect<span className="text-primary">X</span>
            </h1>

            <p className="text-text-secondary">
                Stay connected. Anywhere, anytime.
            </p>

            <div className="flex gap-4">
                <Link
                    to="/login"
                    className="rounded-lg bg-primary px-6 py-3 text-white"
                >
                    Login
                </Link>

                <Link
                    to="/register"
                    className="rounded-lg border border-border px-6 py-3"
                >
                    Register
                </Link>
            </div>
        </main>
    );
}