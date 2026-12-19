import type { LucideIcon } from "lucide-react";

export function StatCard({ title, value, icon: Icon, tone }: {
    title: string; value: number; icon: LucideIcon; tone: string;
}) {
    return (
        <div className="flex items-center justify-between rounded-xl border bg-card p-5">
            <div>
                <p className="text-sm text-muted-foreground">{title}</p>
                <p className="mt-1 text-2xl font-semibold">{value}</p>
            </div>
            <div className={`rounded-lg p-3 ${tone}`}><Icon className="h-5 w-5" /></div>
        </div>
    );
}