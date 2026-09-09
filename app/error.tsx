"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const status = (error as Error & { status?: number }).status;
  const message = error?.message?.trim();
  const [showMore, setShowMore] = useState(false);

  const title = useMemo(() => {
    const lowerMessage = message?.toLowerCase() || "";
    if (status === 404) return "404 | Not Found";
    if (status === 400) return "Bad Request";
    if (status === 408 || lowerMessage.includes("timeout")) {
      return "Request Timeout";
    }
    if (
      lowerMessage.includes("fetch failed") ||
      lowerMessage.includes("network")
    ) {
      return "Network Error";
    }
    if (status && status >= 500) return "Internal Server Error";
    return "Oops! Something went wrong.";
  }, [message, status]);

  const details = useMemo(() => {
    const err = error as Error & { status?: number; digest?: string };
    return [
      { label: "Status", value: err.status },
      { label: "Message", value: message },
      { label: "Name", value: err.name },
      { label: "Digest", value: err.digest },
    ].filter((item) => item.value);
  }, [error, message]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-6  p-4">
      <AlertCircle className="w-16 h-16 text-red-600 dark:text-red-400" />
      <h2 className="text-2xl font-semibold text-red-700 dark:text-red-300">
        {title}
      </h2>
      <div className="text-center text-gray-700 dark:text-gray-300 max-w-sm space-y-2">
        <p className="flex text-center items-center gap-2">
          {message || "Unexpected error occurred. Please try again later."}{" "}
          <span
            className="text-sm cursor-pointer font-semibold hover:underline"
            onClick={() => setShowMore((prev) => !prev)}
          >
            {showMore ? "Show Less" : "Show More"}
          </span>
        </p>
        {status ? (
          <p className="text-sm text-muted-foreground">Status: {status}</p>
        ) : null}
      </div>
      {showMore && (
        <div className="w-full max-w-2xl rounded-lg border border-border bg-muted/40 p-4 text-sm">
          <div className="space-y-1">
            {details.map((item) => (
              <div key={item.label} className="flex justify-between gap-4">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="text-foreground break-all text-right">
                  {String(item.value)}
                </span>
              </div>
            ))}
          </div>
          {error?.stack ? (
            <pre className="mt-3 max-h-48 overflow-auto rounded bg-background p-3 text-xs text-foreground/90">
              {error.stack}
            </pre>
          ) : null}
        </div>
      )}
      <div className="flex flex-col items-center gap-3">
        <Button variant="default" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    </div>
  );
}
