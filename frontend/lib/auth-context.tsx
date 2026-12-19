"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { User } from "@/types";

type AuthCtx = {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<{ user: User }>("/auth/me")
            .then((d) => setUser(d.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const login = async (email: string, password: string) => {
        const d = await api<{ user: User }>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        setUser(d.user);
        router.push("/dashboard");
    };

    const register = async (name: string, email: string, password: string) => {
        const d = await api<{ user: User }>("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        });
        setUser(d.user);
        router.push("/dashboard");
    };

    const logout = async () => {
        await api("/auth/logout", { method: "POST" }).catch(() => { });
        setUser(null);
        router.push("/login");
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}