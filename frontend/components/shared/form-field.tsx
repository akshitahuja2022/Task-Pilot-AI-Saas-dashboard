import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = React.ComponentProps<"input"> & { label: string; error?: string };

export function FormField({ label, error, id, ...props }: Props) {
    const fieldId = id ?? props.name;
    return (
        <div className="space-y-2">
            <Label htmlFor={fieldId}>{label}</Label>
            <Input
                id={fieldId}
                aria-invalid={!!error}
                aria-describedby={error ? `${fieldId}-error` : undefined}
                {...props}
            />
            {error && (
                <p id={`${fieldId}-error`} role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}