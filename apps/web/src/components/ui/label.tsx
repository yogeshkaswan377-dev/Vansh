import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
    HTMLLabelElement,
    React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
    <label
        ref={ref}
        className={cn(
            "font-label text-label-sm uppercase text-light-on-surface-variant",
            className,
        )}
        {...props}
    />
));
Label.displayName = "Label";