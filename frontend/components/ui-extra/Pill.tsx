import { pillStyles } from "@/lib/format";

export function Pill({ value }: { value: string }) {
    return (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${pillStyles[value] ?? ""}`}>
            {value.replace("-", " ")}
        </span>
    );
}