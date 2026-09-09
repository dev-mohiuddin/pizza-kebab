"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function SourceHandler() {
  const searchParams = useSearchParams();
  const source = searchParams.get("source");

  useEffect(() => {
    if (source) {
      localStorage.setItem("order_source", source);
    }
  }, [source]);

  return null;
}

export default function StoreSource() {
  return (
    <Suspense fallback={null}>
      <SourceHandler />
    </Suspense>
  );
}
