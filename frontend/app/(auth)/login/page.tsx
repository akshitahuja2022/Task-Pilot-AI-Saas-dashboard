"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

const schema = z.object({
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
    const { login } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({ resolver: zodResolver(schema) });

    const onSubmit = async (v: FormData) => {
        try {
            await login(v.email, v.password);
        } catch (e) {
            toast.error(e instanceof ApiError ? e.message : "Something went wrong");
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 font-[family-name:var(--font-inter)] shadow-sm sm:p-8">
            <div className="mb-8 space-y-2 text-center">
                <h1 className="text-3xl font-semibold tracking-tight text-slate-800">Welcome Back</h1>
                <p className="text-sm text-slate-500">Sign in to continue to your dashboard.</p>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <FormField
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    error={errors.email?.message}
                    className="h-11 bg-white"
                    {...register("email")}
                />
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            aria-invalid={!!errors.password}
                            aria-describedby={errors.password ? "password-error" : undefined}
                            className="h-11 bg-white pr-11"
                            {...register("password")}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword((visible) => !visible)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset"
                        >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                    </div>
                    {errors.password && (
                        <p id="password-error" role="alert" className="text-sm text-destructive">
                            {errors.password.message}
                        </p>
                    )}
                </div>
                <Button
                    type="submit"
                    className="h-11 w-full bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Logging in…" : "Login"}
                </Button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">
                Don&apos;t have an account?{" "}
                <Link
                    href="/register"
                    className="font-semibold text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                    Sign up
                </Link>
            </p>
        </section>
    );
}