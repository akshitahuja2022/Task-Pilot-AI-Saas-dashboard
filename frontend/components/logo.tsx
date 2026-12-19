import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
    return (
        <Link href={href} className={cn("text-2xl font-bold tracking-tight text-slate-900", className)}>
            TaskPilot <span className="text-indigo-600">AI</span>
        </Link>
    );
}