"use client";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarNav } from "./sidebar-nav";
import { useAuth } from "@/lib/auth-context";


export function Header() {
    const [open, setOpen] = useState(false);
    const { user, logout } = useAuth();
    return (
        <header className="flex h-14 items-center gap-3 border-b bg-background px-4">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger
                    render={
                        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />
                    }
                >
                    <Menu className="h-5 w-5" />
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                    <SheetTitle className="px-4 py-4 text-lg font-semibold">TaskPilot AI</SheetTitle>
                    <SidebarNav onNavigate={() => setOpen(false)} />
                </SheetContent>
            </Sheet>
            <div className="ml-auto flex items-center gap-3">
                <span className="hidden text-sm text-muted-foreground sm:inline">{user?.name}</span>
                <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
            </div>
        </header>
    );
}