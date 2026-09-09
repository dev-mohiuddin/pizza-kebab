"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

function ReservationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const queryString = searchParams.toString();
    const targetPath = queryString ? `/reservation/drink?${queryString}` : "/reservation/drink";
    
  
    router.push(targetPath);
    
  }, [router, searchParams]);

  return null;
}

export default ReservationPage;
