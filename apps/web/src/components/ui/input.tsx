import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, type, ...props }, ref) => (
        <input
            type={type}
            ref={ref}
            className={cn(
                "flex h-10 w-full border-0 border-b border-light-outline bg-transparent px-0 py-gutter-sm font-body text-body-md text-light-on-surface placeholder:italic placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50",
                className,
            )}
            {...props}
        />
    ),
);
Input.displayName = "Input";

export { Input };