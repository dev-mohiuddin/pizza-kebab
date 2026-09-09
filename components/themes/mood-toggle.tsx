"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ModeToggle({
  scrolled,
  alwaysSolid,
}: {
  scrolled?: boolean;
  alwaysSolid?: boolean;
}) {
  const { setTheme } = useTheme();
  const isSolid = scrolled || alwaysSolid;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Toggle theme"
          className={cn(
            "h-9 w-9 flex cursor-pointer items-center justify-center rounded-full transition-colors focus:outline-none",
            isSolid
              ? "bg-secondary/80 dark:bg-white/10 ring-1 ring-border/50 dark:ring-white/10 text-foreground dark:text-white"
              : "bg-white/10 ring-1 ring-white/20 text-white hover:bg-white/20"
          )}
        >
          <span className="relative block">
            <Sun
              className={cn(
                "h-[1.2rem] w-[1.32em] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90",
                isSolid ? "text-foreground dark:text-white" : "text-white"
              )}
            />
            <Moon
              className={cn(
                "absolute inset-0 h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0",
                isSolid ? "text-foreground dark:text-white" : "text-white"
              )}
            />
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>
          Light
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
