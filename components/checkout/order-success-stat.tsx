import type { ReactNode } from "react";

export function OrderSuccessStat({
  icon,
  label,
  value,
  className = "",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`p-3 bg-secondary/40 dark:bg-muted/20 rounded-xl border border-border/60 flex flex-col items-center text-center ${className}`}
    >
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-sm font-semibold text-foreground leading-snug">
        {value}
      </span>
    </div>
  );
}
