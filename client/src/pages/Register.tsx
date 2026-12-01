import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

import { toast } from "sonner";

import { authService } from "../services/auth.service";
import { getApiError } from "../utils/apiError";

export default function Register() {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (isLoading) return;

        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);

        try {
            await authService.register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password
            });

            toast.success("Account created successfully");

            navigate("/login", { replace: true });

        } catch (error) {
            toast.error(getApiError(error));

        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div>

            <h1 className="text-3xl font-bold tracking-tight">
                Create your account
            </h1>

            <p className="mt-2 text-sm text-text-secondary">
                Join ConnectX and start connecting.
            </p>

            <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-5"
            >

                <Input
                    label="Full name"
                    placeholder="Enter your name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({
                        ...prev,
                        name: e.target.value
                    }))}
                    minLength={2}
                    maxLength={50}
                    disabled={isLoading}
                    required
                />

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
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={(e) => {
                        setError("");

                        setFormData((prev) => ({
                            ...prev,
                            password: e.target.value
                        }));
                    }}
                    minLength={8}
                    maxLength={72}
                    disabled={isLoading}
                    required
                />

                <Input
                    label="Confirm password"
                    type="password"
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={(e) => {
                        setError("");

                        setFormData((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value
                        }));
                    }}
                    disabled={isLoading}
                    error={error}
                    required
                />

                <Button
                    type="submit"
                    className="w-full"
                    isLoading={isLoading}
                >
                    {isLoading ? "Creating account..." : "Create account"}
                </Button>

            </form>

            <p className="mt-6 text-center text-sm text-text-secondary">
                Already have an account?{" "}

                <Link
                    to="/login"
                    className="font-semibold text-primary hover:underline"
                >
                    Sign in
                </Link>
            </p>

        </div>
    );
}