export function ProgressBar({ value }: { value: number }) {
    return (
        <div className="h-2 w-full rounded-full bg-muted">
            <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${value}%` }} />
        </div>
    );
}