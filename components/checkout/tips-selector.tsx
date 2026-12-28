"use client";

import React, { memo } from "react";
import { Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn, formatCurrency, getCurrencySymbol } from "@/lib/utils";

export const TIP_PERCENTAGES = [5, 10, 15] as const;

export type TipOption = "none" | "custom" | (typeof TIP_PERCENTAGES)[number];

export interface TipsState {
  option: TipOption;
  custom: string;
}

export const INITIAL_TIPS_STATE: TipsState = { option: "none", custom: "" };

const roundMoney = (value: number) =>
  Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : 0;

export function getPercentTip(subtotal: number, percent: number) {
  return roundMoney((Number(subtotal) || 0) * (percent / 100));
}

export function getTipsAmount(state: TipsState, subtotal: number) {
  if (state.option === "none") return 0;
  if (state.option === "custom") return roundMoney(parseFloat(state.custom));
  return getPercentTip(subtotal, state.option);
}

function sanitizeCustomTip(value: string) {
  const cleaned = value.replace(/,/g, ".").replace(/[^\d.]/g, "");
  const [whole, ...rest] = cleaned.split(".");
  const integer = whole.slice(0, 5);
  if (rest.length === 0) return integer;
  return `${integer}.${rest.join("").slice(0, 2)}`;
}

interface TipsSelectorProps {
  subtotal: number;
  value: TipsState;
  onChange: (next: TipsState) => void;
}

function TipButton({
  selected,
  onClick,
  className,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-1.5 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-cyellow/50",
        selected
          ? "border-cyellow bg-cyellow/10 text-foreground ring-1 ring-cyellow"
          : "border-border bg-background text-foreground hover:border-cyellow/60 hover:bg-muted/50",
        className,
      )}
    >
      {children}
    </button>
  );
}

const TipsSelector = memo(({ subtotal, value, onChange }: TipsSelectorProps) => {
  const select = (option: TipOption) => {
    if (option === value.option) return;
    onChange({ option, custom: "" });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">
          We will greatly appreciate any Tips to help our Staff.
        </p>
        <p className="text-sm font-normal text-muted-foreground">Tips</p>
      </div>

      <div
        role="group"
        aria-label="Tips"
        className="grid grid-cols-[minmax(0,0.8fr)_repeat(4,minmax(0,1fr))] gap-1.5 sm:gap-2"
      >
        <TipButton
          selected={value.option === "none"}
          onClick={() => select("none")}
        >
          <span className="text-xs font-semibold sm:text-sm">None</span>
        </TipButton>

        {TIP_PERCENTAGES.map((percent) => (
          <TipButton
            key={percent}
            selected={value.option === percent}
            onClick={() => select(percent)}
          >
            <span className="max-w-full break-all text-[11px] leading-tight font-semibold sm:text-sm">
              {formatCurrency(getPercentTip(subtotal, percent))}
            </span>
            <span className="text-[10px] text-muted-foreground sm:text-xs">
              {`${percent}%`}
            </span>
          </TipButton>
        ))}

        <TipButton
          selected={value.option === "custom"}
          onClick={() => select("custom")}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          <span className="text-[10px] font-medium sm:text-xs">Custom</span>
        </TipButton>
      </div>

      {value.option === "custom" && (
        <div className="flex h-11 items-center gap-2 rounded-md border border-input bg-background px-3 shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
          <span className="shrink-0 text-sm text-muted-foreground">
            {getCurrencySymbol()}
          </span>
          <Input
            autoFocus
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label="Custom tip amount"
            placeholder="Enter custom tip"
            value={value.custom}
            onChange={(e) =>
              onChange({ option: "custom", custom: sanitizeCustomTip(e.target.value) })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
            className="h-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>
      )}
    </div>
  );
});

TipsSelector.displayName = "TipsSelector";

export default TipsSelector;
