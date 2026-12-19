"use client";
import { useState } from "react";
import { LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarNav } from "./sidebar-nav";
import { useAuth } from "@/lib/auth-context";


export function Header() {
    const [open, setOpen] = useState(false);
    const { user, logout } = useAuth();
    return (
        <header className="flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 font-[family-name:var(--font-inter)] md:px-6">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger
                    render={
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-indigo-500 md:hidden"
                            aria-label="Open menu"
                        />
                    }
                >
                    <Menu className="size-5" />
                </SheetTrigger>
                <SheetContent side="left" className="w-72 border-r border-slate-200 bg-white p-0">
                    <SheetTitle className="border-b border-slate-100 px-5 py-5 text-lg font-semibold tracking-tight text-slate-800">
                        TaskPilot AI
                    </SheetTitle>
                    <SidebarNav onNavigate={() => setOpen(false)} />
                </SheetContent>
            </Sheet>
            <div className="ml-auto flex items-center gap-3 sm:gap-4">
                {user?.name && (
                    <div className="flex items-center gap-2.5">
                        <span
                            aria-hidden="true"
                            className="flex size-8 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700"
                        >
                            {user.name.trim().charAt(0).toUpperCase()}
                        </span>
                        <span className="hidden text-sm font-medium text-slate-700 sm:inline">{user.name}</span>
                    </div>
                )}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={logout}
                    className="cursor-pointer h-9 gap-2 border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-indigo-500"
                >
                    <LogOut className="size-4" />
                    Logout
                </Button>
            </div>
        </header>
    );
}