import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "cursor-pointer inline-flex items-center justify-center gap-2 font-medium text-sm whitespace-nowrap rounded-lg transition-all",
    "disabled:pointer-events-none disabled:border-0 disabled:bg-gray-100 disabled:text-gray-400 disabled:select-none",
    "[&_svg]:pointer-events-none [&_svg]:size-4 shrink-0 [&_svg]:shrink-0",
    "outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
    "aria-invalid:ring-red-500/20 aria-invalid:border-red-500",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        newPrimary: "text-white bg-[#1F5AA6] hover:bg-[#1a4e8f] rounded-lg shadow-xs",
        destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20",
        outline:
          "bg-background border border-gray-200 text-foreground hover:bg-gray-100 hover:text-accent-foreground shadow-xs",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-gray-100 hover:text-accent-foreground",
        link: "text-[#1F5AA6] underline-offset-4 hover:underline",
        download: "bg-green-50 text-green-600 hover:bg-green-100 border border-green-200/70",
        dangers: "text-red-600 bg-red-50 hover:bg-red-100 rounded-lg",
        success: "text-green-600 bg-green-50 hover:bg-green-100 rounded-lg",
        warning: "text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg",
        iconView:
          "w-8 h-8 p-0 flex items-center justify-center rounded-lg border border-gray-200 hover:border-[#1F5AA6] hover:bg-[#EFF4FB] text-gray-500 hover:text-[#1F5AA6] transition-all",
        iconEdit:
          "w-8 h-8 p-0 flex items-center justify-center rounded-lg border border-gray-200 hover:border-orange-400 hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-all",
        iconDelete:
          "w-8 h-8 p-0 flex items-center justify-center rounded-lg border border-gray-200 hover:border-red-400 hover:bg-red-50 text-gray-500 hover:text-red-600 transition-all",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-10 rounded-lg px-6",
        icon: "h-9 w-9 p-0",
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
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
