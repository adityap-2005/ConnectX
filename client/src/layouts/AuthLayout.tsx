import { Outlet } from "react-router-dom";
import {
    MessageCircle,
    ShieldCheck,
    Zap
} from "lucide-react";

import Logo from "../components/ui/Logo";

export default function AuthLayout() {
    return (
        <main className="grid min-h-dvh lg:grid-cols-2">

            {/* Branding section */}
            <section className="hidden flex-col justify-between bg-primary p-12 text-white lg:flex">

                <div className="flex items-center gap-3">
                    <MessageCircle size={32} />

                    <span className="text-3xl font-bold">
                        ConnectX
                    </span>
                </div>

                <div className="max-w-lg">
                    <h1 className="text-5xl font-bold leading-tight">
                        Great conversations start here.
                    </h1>

                    <p className="mt-5 text-lg text-blue-100">
                        Connect with people and share moments
                        through real-time conversations.
                    </p>

                    <div className="mt-10 space-y-6">

                        <div className="flex items-center gap-4">
                            <Zap size={24} />
                            <span>Instant real-time messaging</span>
                        </div>

                        <div className="flex items-center gap-4">
                            <ShieldCheck size={24} />
                            <span>Authenticated conversations</span>
                        </div>

                        <div className="flex items-center gap-4">
                            <MessageCircle size={24} />
                            <span>Stay connected anywhere</span>
                        </div>

                    </div>
                </div>

                <p className="text-sm text-blue-100">
                    ConnectX — Built for better conversations.
                </p>

            </section>

            {/* Authentication section */}
            <section className="flex items-center justify-center bg-surface p-6 sm:p-12">

                <div className="w-full max-w-md">

                    <div className="mb-10">
                        <Logo />
                    </div>

                    <Outlet />

                </div>

            </section>

        </main>
    );
}