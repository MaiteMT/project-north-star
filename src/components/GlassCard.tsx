import { cn } from "@/lib/cn";
import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "darker";
}

export function GlassCard({ className, variant = "default", children, ...props }: GlassCardProps) {
    return (
        <div
            className={cn(
                "glass-card p-6 transition-all duration-300",
                variant === "darker" && "bg-black/20",
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}
