import type { LucideIcon } from "lucide-react";

export function StatCard({ title, value, icon: Icon, tone }: {
    title: string; value: number; icon: LucideIcon; tone: string;
}) {
    return (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-200">
            <div>
                <p className="text-sm text-slate-500">{title}</p>
                <p className="mt-1 text-2xl font-semibold text-slate-800">{value}</p>
            </div>
            <div className={`rounded-lg p-3 ${tone}`}><Icon className="h-5 w-5" /></div>
        </div>
    );
}