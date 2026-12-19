import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <div className="p-2 gap-2.5">
                <Logo />
            </div>
            <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
                <div className="w-full max-w-md">
                    {children}
                </div>
            </main>
        </>
    );
}