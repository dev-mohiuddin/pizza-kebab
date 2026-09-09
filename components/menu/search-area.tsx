"use client";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Search, X } from "lucide-react";
import { formatLabel } from "@/lib/utils";
import { useState } from "react";

interface SearchAreaProps {
  title: React.ReactNode;
  categoryName?: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

function SearchArea({ title, categoryName, searchQuery, onSearchChange }: SearchAreaProps) {
  const handleClear = () => {
    onSearchChange("");
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        {title}
      </div>
      <div className="flex w-full md:max-w-xs items-center space-x-2">
        <div className="relative w-full">
          <Input
            type="text"
            placeholder={`Search ${formatLabel(categoryName || "Menu Items")}`}
            className="pr-20 bg-background border-border"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={handleClear}
              className="absolute right-10 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <Button
            size="icon"
            className="absolute right-0 top-0 h-full rounded-l-none bg-cyellow hover:bg-[#b08d55] text-white"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default SearchArea;
