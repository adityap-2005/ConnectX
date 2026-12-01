import { useEffect } from "react";
import { GuestRoute, ProtectedRoute } from "./components/AuthRoutes";
import Button from "./components/ui/Button";
import Logo from "./components/ui/Logo";
import { authService } from "./services/auth.service";
import { useAuthStore } from "./stores/auth.store";
import { Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";

import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import People from "./pages/People";
import Settings from "./pages/Settings";

function App() {
    const isInitializing = useAuthStore((state) => state.isInitializing);
    const initializationFailed = useAuthStore((state) => state.initializationFailed);
    const isLoggingOut = useAuthStore((state) => state.isLoggingOut);

    useEffect(() => {
        void authService.initialize();
    }, []);

    if (isInitializing || initializationFailed || isLoggingOut) {
        return (
            <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
                <Logo />
                {initializationFailed ? (
                    <>
                        <p role="alert">We couldn’t check your session. Try again when the service is reachable.</p>
                        <Button onClick={() => void authService.initialize()}>Try again</Button>
                    </>
                ) : (
                    <p role="status">{isLoggingOut ? "Signing out…" : "Checking your session…"}</p>
                )}
            </main>
        );
    }
    return (
        <Routes>

            <Route path="/" element={<Landing />} />

            <Route element={<GuestRoute />}>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>
                    <Route path="/chat" element={<Chat />} />
                    <Route path="/people" element={<People />} />
                    <Route path="/settings" element={<Settings />} />
                </Route>
            </Route>

            <Route path="*" element={<NotFound />} />

        </Routes>
    );
}

export default App;
