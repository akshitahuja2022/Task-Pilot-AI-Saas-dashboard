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
        <>
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold">Create your account</h1>
                <p className="text-sm text-muted-foreground">Start managing projects with TaskPilot AI</p>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <FormField label="Name" autoComplete="name" error={errors.name?.message} {...register("name")} />
                <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
                <FormField label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
                <FormField label="Confirm password" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account…" : "Register"}
                </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground">
                Already have an account? <Link href="/login" className="font-medium text-foreground underline">Login</Link>
            </p>
        </>
    );
}