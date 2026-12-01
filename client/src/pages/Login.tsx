import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

import { toast } from "sonner";

import { authService } from "../services/auth.service";
import { useAuthStore } from "../stores/auth.store";
import { getApiError } from "../utils/apiError";

export default function Login() {

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const setAuth = useAuthStore((state) => state.setAuth);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (isLoading) return;

        setIsLoading(true);

        try {
            const result = await authService.login({
                email: formData.email.trim(),
                password: formData.password
            });

            setAuth(result.user, result.accessToken);

            toast.success("Login successful");

            navigate("/chat", { replace: true });

        } catch (error) {
            toast.error(getApiError(error));

        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div>

            <h1 className="text-3xl font-bold tracking-tight">
                Welcome back
            </h1>

            <p className="mt-2 text-sm text-text-secondary">
                Sign in to continue to ConnectX.
            </p>

            <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
            >

                <Input
                    label="Email address"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData((prev) => ({
                        ...prev,
                        email: e.target.value
                    }))}
                    disabled={isLoading}
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={(e) => setFormData((prev) => ({
                        ...prev,
                        password: e.target.value
                    }))}
                    maxLength={72}
                    disabled={isLoading}
                    required
                />

                <Button
                    type="submit"
                    className="w-full"
                    isLoading={isLoading}
                >
                    {isLoading ? "Signing in..." : "Sign in"}
                </Button>

            </form>

            <p className="mt-6 text-center text-sm text-text-secondary">
                Don't have an account?{" "}

                <Link
                    to="/register"
                    className="font-semibold text-primary hover:underline"
                >
                    Create account
                </Link>
            </p>

        </div>
    );
}