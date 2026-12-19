import { Header } from "@/components/layout/header";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { RequireAuth } from "@/components/layout/require-auth";
import { Logo } from "@/components/logo";
export const instant = false;
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <RequireAuth>
            <div className="flex min-h-screen">
                <aside className="hidden w-60 shrink-0 border-r md:block">
                    <Logo href="/dashboard" className="block px-3 pt-2 pb-4" />
                    <SidebarNav />
                </aside>
                <div className="flex min-w-0 flex-1 flex-col">
                    <Header />
                    <main id="main" className="flex-1 p-4 md:p-6">{children}</main>
                </div>
            </div>
        </RequireAuth>

    );
}