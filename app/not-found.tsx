"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-6 bg-gray-50 dark:bg-gray-950 p-4">
      <XCircle className="w-16 h-16 text-gray-400 dark:text-gray-500" />
      <h2 className="text-3xl font-bold text-gray-700 dark:text-gray-200">
        404 | Page Not Found
      </h2>
      <p className="text-center text-gray-600 dark:text-gray-400 max-w-sm">
        Sorry, the page you are looking for does not exist or has been moved.
      </p>
      <Link href="/">
        <Button variant="default">Go Back Home</Button>
      </Link>
    </div>
  );
}
