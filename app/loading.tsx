// import { Loader2 } from "lucide-react";

// export default function Loading() {
//   return (
//     <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-900">
//       <div className="flex flex-col items-center gap-4">
//         <Loader2 className="animate-spin w-10 h-10 text-blue-600 dark:text-blue-400" />
//         <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
//           Loading, please wait...
//         </p>
//       </div>
//     </div>
//   );
// }
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingPage() {
  return (
    <div className="w-full min-h-screen bg-background p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-10">
        {/* --- Top Section: Tagline --- */}
        <div className="flex flex-col items-center gap-2">
          <Skeleton className="h-4 w-[300px] rounded-full" />
        </div>

        {/* --- Category Pills Section --- */}
        <div className="flex flex-col items-center gap-6 mt-16">
          {/* Top Row Categories */}
          <div className="flex flex-wrap justify-center gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-32 rounded-full" />
            ))}
          </div>
          {/* Bottom Row (Combo Meal simulation) */}
          <Skeleton className="h-14 w-36 rounded-full" />
        </div>

        {/* --- Controls: Title & Search --- */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end pt-4">
          {/* Page Title (Drink) */}
          <Skeleton className="h-9 w-24 rounded-md" />

          {/* Search Bar */}
          <div className="flex w-full max-w-xs items-center gap-2">
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-10 w-12 rounded-md" />
          </div>
        </div>

        {/* --- Product Grid --- */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Individual Card Component ---
function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border p-4 shadow-sm">
      {/* 1. Card Title */}
      <div className="mb-4 flex justify-center">
        <Skeleton className="h-6 w-3/5 rounded-md" />
      </div>

      {/* 2. Main Image Area (Rich Details) */}
      <div className="relative mb-4 aspect-[4/3] w-full overflow-hidden rounded-lg">
        <Skeleton className="h-full w-full" />

        {/* Simulating Overlay Badges inside the image for 'Rich' feel */}
        <div className="absolute bottom-2 left-2">
          <Skeleton className="h-5 w-16 rounded-sm opacity-50" />
        </div>
        <div className="absolute bottom-2 right-2">
          <Skeleton className="h-5 w-10 rounded-sm opacity-50" />
        </div>
        <div className="absolute top-2 right-2">
          <Skeleton className="h-6 w-6 rounded-full opacity-50" />
        </div>
      </div>

      {/* 3. Size and Price Row */}
      <div className="mb-4 flex items-center justify-between px-1">
        <Skeleton className="h-4 w-12 rounded-sm" /> {/* Size label */}
        <Skeleton className="h-5 w-10 rounded-sm" /> {/* Price */}
      </div>

      {/* 4. Small Tag (CAF) */}
      <div className="mb-5 px-1">
        <Skeleton className="h-3 w-8 rounded-sm" />
      </div>

      {/* 5. Action Buttons (Add to cart & Customize) */}
      <div className="mt-auto flex gap-3">
        <Skeleton className="h-10 flex-1 rounded-full" />
        <Skeleton className="h-10 flex-1 rounded-full opacity-70" />
      </div>
    </div>
  );
}
