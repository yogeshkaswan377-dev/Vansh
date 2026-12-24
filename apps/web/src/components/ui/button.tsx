import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap font-label uppercase tracking-[1.2px] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                default:
                    "border border-light-primary bg-light-primary text-light-on-primary hover:bg-light-primary-container",
                destructive:
                    "border border-light-error bg-light-error text-light-on-error hover:bg-light-error/90",
                outline:
                    "border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low",
                secondary:
                    "border border-light-secondary bg-light-secondary text-light-on-secondary hover:bg-light-secondary/90",
                ghost:
                    "border border-transparent bg-transparent text-light-on-surface hover:bg-light-surface-container-low",
                link: "text-light-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "px-gutter-lg py-2.5 text-label-sm",
                sm: "px-gutter-md py-1.5 text-label-sm",
                lg: "px-gutter-xl py-gutter-md text-label-lg",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, children, ...props }, ref) => {
        if (asChild && React.isValidElement(children)) {
            return React.cloneElement(children as React.ReactElement, {
                className: cn(buttonVariants({ variant, size, className }), (children.props as { className?: string })?.className),
                ...props,
            });
        }
        return (
            <button
                ref={ref}
                className={cn(buttonVariants({ variant, size, className }))}
                {...props}
            >
                {children}
            </button>
        );
    },
);
Button.displayName = "Button";

export { Button, buttonVariants };