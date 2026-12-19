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

const schema = z
    .object({
        name: z.string().trim().min(2, "Name must be at least 2 characters"),
        email: z.string().trim().email("Enter a valid email"),
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((d) => d.password === d.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
    const { register: signUp } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({ resolver: zodResolver(schema) });

    const onSubmit = async (v: FormData) => {
        try {
            await signUp(v.name, v.email, v.password);
            toast.success("Account created");
        } catch (e) {
            toast.error(e instanceof ApiError ? e.message : "Something went wrong");
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 font-[family-name:var(--font-inter)] shadow-sm sm:p-8">
            <div className="mb-8 space-y-2 text-center">
                <h1 className="text-3xl font-semibold tracking-tight text-slate-800">Create your account</h1>
                <p className="text-sm text-slate-500">Sign up to get started with your dashboard.</p>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <FormField
                    label="Name"
                    placeholder="Your name"
                    autoComplete="name"
                    error={errors.name?.message}
                    className="h-11 bg-white"
                    {...register("name")}
                />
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
                            placeholder="At least 8 characters"
                            autoComplete="new-password"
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
                <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                    <div className="relative">
                        <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Re-enter your password"
                            autoComplete="new-password"
                            aria-invalid={!!errors.confirmPassword}
                            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                            className="h-11 bg-white pr-11"
                            {...register("confirmPassword")}
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword((visible) => !visible)}
                            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            aria-pressed={showConfirmPassword}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset"
                        >
                            {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                    </div>
                    {errors.confirmPassword && (
                        <p id="confirmPassword-error" role="alert" className="text-sm text-destructive">
                            {errors.confirmPassword.message}
                        </p>
                    )}
                </div>
                <Button
                    type="submit"
                    className="h-11 w-full bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Creating account…" : "Create account"}
                </Button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-semibold text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                    Sign in
                </Link>
            </p>
        </section>
    );
}