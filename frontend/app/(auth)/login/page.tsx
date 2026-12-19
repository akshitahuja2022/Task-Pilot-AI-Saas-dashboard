"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-field";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

const schema = z.object({
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
    const { login } = useAuth();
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
        <>
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold">Welcome back</h1>
                <p className="text-sm text-muted-foreground">Login to your TaskPilot AI workspace</p>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
                <FormField label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Logging in…" : "Login"}
                </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground">
                No account? <Link href="/register" className="font-medium text-foreground underline">Register</Link>
            </p>
        </>
    );
}