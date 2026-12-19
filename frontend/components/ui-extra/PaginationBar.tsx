import { Button } from "@/components/ui/button";
import type { Pagination } from "@/types";

export function PaginationBar({ p, onPage }: { p: Pagination; onPage: (n: number) => void }) {
    if (p.totalPages <= 1) return null;
    return (
        <div className="flex items-center justify-between pt-4 text-sm">
            <span className="text-muted-foreground">Page {p.page} of {p.totalPages} · {p.total} total</span>
            <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={p.page <= 1} onClick={() => onPage(p.page - 1)}>Previous</Button>
                <Button variant="outline" size="sm" disabled={p.page >= p.totalPages} onClick={() => onPage(p.page + 1)}>Next</Button>
            </div>
        </div>
    );
}