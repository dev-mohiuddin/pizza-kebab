"use client";
import { useState, useMemo, use, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import SearchArea from "./search-area";
import MenuSection from "./menu-item";
import { AnimatePresence } from "framer-motion";
import { useDebounce } from "@/lib/hooks";
import { MenuSkeleton } from "../common/product-card";
import { getMenuItemsByCtgId, getReservationDetails } from "@/lib/api/server-api";
import { setLoading, setReservationData, setError } from "@/redux/slices/reservation-details-slice";
import { Button } from "../ui/button";
import { cn, formatLabel } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import ReservationValidationError from "./reservation-validation-error";

interface MenuData {
  items: any[];
  categories: any[];
  subCategories: any[];
  errorType?: string;
  errorCode?: string;
  message?: string;
  data?: any;
}

interface MenuWithSearchProps {
  menuDataPromise: Promise<MenuData>;
  category: string;
  menuItemId?: number;
}

export default function MenuWithSearch({
  menuDataPromise,
  category,
  menuItemId,
}: MenuWithSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 300);
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  // States to keep SearchArea and Breadcrumb visible during Suspend
  const [activeCategoryName, setActiveCategoryName] = useState<string | null>(
    null,
  );
  const [activeSubCategoryName, setActiveSubCategoryName] = useState<
    string | null
  >(null);
  const [resetKey, setResetKey] = useState(0);

  // Fetch reservation details when component mounts and has query params
  useEffect(() => {
    const reservationId = searchParams.get("reservation_id");
    const key = searchParams.get("key");

    if (reservationId && key) {
      dispatch(setLoading(true));
      getReservationDetails(reservationId, key)
        .then((data) => {
          if (data) {
            dispatch(setReservationData(data));
          } else {
            dispatch(setError("Failed to load reservation details"));
          }
        })
        .catch((error) => {
          console.error("Error fetching reservation details:", error);
          dispatch(setError(error?.message || "Failed to load reservation details"));
        })
        .finally(() => {
          dispatch(setLoading(false));
        });
    }
  }, [searchParams, dispatch]);

  const handleReset = () => {
    setActiveCategoryName(null);
    setActiveSubCategoryName(null);
    setResetKey((prev) => prev + 1); // Triggers internal reset in FilteredMenuContent
  };

  const breadcrumb = (
    <div className="flex items-center gap-1.5 text-lg font-medium">
      <button
        onClick={handleReset}
        className={cn(
          "hover:text-cyellow transition-colors",
          !activeCategoryName ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {formatLabel(category)}
      </button>

      {activeCategoryName && (
        <>
          <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          <span
            className={cn(
              "transition-colors",
              !activeSubCategoryName
                ? "text-foreground"
                : "text-muted-foreground",
            )}
          >
            {activeCategoryName}
          </span>
        </>
      )}

      {activeSubCategoryName && (
        <>
          <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
          <span className="text-foreground">{activeSubCategoryName}</span>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-[50vh] space-y-6">
      {/* SearchArea stays OUTSIDE Suspense */}
      <SearchArea
        title={breadcrumb}
        categoryName={activeSubCategoryName || activeCategoryName || category}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <Suspense fallback={<MenuSkeleton />}>
        <FilteredMenuContent
          key={resetKey}
          menuDataPromise={menuDataPromise}
          debouncedSearch={debouncedSearch}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          category={category}
          menuItemId={menuItemId}
          onStateChange={(cat, sub) => {
            setActiveCategoryName(cat);
            setActiveSubCategoryName(sub);
          }}
        />
      </Suspense>
    </div>
  );
}

function FilteredMenuContent({
  menuDataPromise,
  debouncedSearch,
  searchQuery,
  setSearchQuery,
  category,
  menuItemId,
  onStateChange,
}: {
  menuDataPromise: Promise<MenuData>;
  debouncedSearch: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  category: string;
  menuItemId?: number;
  onStateChange: (cat: string | null, sub: string | null) => void;
}) {
  const initialData = use(menuDataPromise);
  const searchParams = useSearchParams();
  
  // Check for reservation validation errors
  if (
    initialData?.errorType === "reservation_validation" &&
    (initialData?.errorCode === "reservation_not_approved" ||
      initialData?.errorCode === "order_already_placed")
  ) {
    return (
      <ReservationValidationError
        errorCode={initialData.errorCode as "reservation_not_approved" | "order_already_placed"}
        message={initialData.message || "An error occurred"}
        data={initialData.data}
      />
    );
  }

  const initialItems = initialData?.items ?? [];
  const categories = initialData?.categories ?? [];
  const initialSubCategories = initialData?.subCategories ?? [];

  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [activeSubCategoryId, setActiveSubCategoryId] = useState<number | null>(
    null,
  );
  const [overrideItems, setOverrideItems] = useState<any[] | null>(null);
  const [subCategories, setSubCategories] = useState<any[]>(
    initialSubCategories,
  );
  const [isLoadingCategory, setIsLoadingCategory] = useState(false);

  const reservationId = searchParams.get("reservation_id");
  const reservationKey = searchParams.get("key");

  const displayedItems = overrideItems ?? initialItems;

  const filteredItems = useMemo(() => {
    if (!debouncedSearch.trim()) return displayedItems;
    const query = debouncedSearch.toLowerCase();
    return displayedItems.filter((item: any) => {
      const name = item?.name?.toLowerCase() || "";
      const description = item?.description?.toLowerCase() || "";
      return name.includes(query) || description.includes(query);
    });
  }, [displayedItems, debouncedSearch]);

  const handleAllItems = () => {
    setActiveCategoryId(null);
    setActiveSubCategoryId(null);
    setOverrideItems(null);
    onStateChange(null, null);
    setSubCategories(initialSubCategories);
  };

  const handleCategorySelect = async (id: number, name: string) => {
    if (!menuItemId) return;
    setIsLoadingCategory(true);
    setActiveCategoryId(id);
    setActiveSubCategoryId(null);
    onStateChange(name, null);

    try {
      const data = await getMenuItemsByCtgId(
        menuItemId,
        id,
        reservationId,
        reservationKey,
      );
      setOverrideItems(data?.items ?? []);
      setSubCategories(data?.subCategories ?? []);
    } catch (error) {
      console.error("Failed to load category items", error);
    } finally {
      setIsLoadingCategory(false);
    }
  };

  const handleSubCategorySelect = async (id: number, name: string) => {
    if (!menuItemId) return;
    setIsLoadingCategory(true);
    setActiveSubCategoryId(id);
    const parentName =
      categories.find((cat) => cat.id === activeCategoryId)?.name ?? null;
    onStateChange(parentName, name);

    try {
      const data = await getMenuItemsByCtgId(
        menuItemId,
        id,
        reservationId,
        reservationKey,
      );
      setOverrideItems(data?.items ?? []);
    } catch (error) {
      console.error("Failed to load sub category items", error);
    } finally {
      setIsLoadingCategory(false);
    }
  };

  return (
    <div className="space-y-6">
      {categories?.length > 0 && (
        <div className="w-full border-b border-border bg-background">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              onClick={handleAllItems}
              className={cn(
                "relative px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap",
                !activeCategoryId
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              All Items
              {!activeCategoryId && (
                <span className="absolute cursor-pointer left-0 right-0 bottom-0 h-0.5 bg-cyellow rounded-full" />
              )}
            </button>

            {categories?.map((item: any) => {
              const isActive = activeCategoryId === item?.id;
              return (
                <button
                  key={item?.id}
                  onClick={() => handleCategorySelect(item?.id, item?.name)}
                  className={cn(
                    "relative px-4 py-3 cursor-pointer text-sm font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item?.name}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-cyellow rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {subCategories?.length > 0 && (
        <div className="w-full border-b border-border bg-background">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {subCategories.map((item: any) => (
              <Button
                key={item?.id}
                variant={
                  activeSubCategoryId === item?.id ? "default" : "outline"
                }
                size="sm"
                className={cn(
                  "rounded-full px-4 whitespace-nowrap transition-all",
                  activeSubCategoryId === item?.id &&
                    "bg-cyellow/90 text-white shadow-md scale-105",
                )}
                onClick={() => handleSubCategorySelect(item?.id, item?.name)}
              >
                {item?.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div>
        {searchQuery && (
          <div className="pb-2">
            <p className="text-sm font-medium text-muted-foreground">
              Showing {filteredItems.length} result
              {filteredItems.length !== 1 ? "s" : ""} for{" "}
              <span className="text-foreground">"{searchQuery}"</span>
            </p>
          </div>
        )}

        {isLoadingCategory ? (
          <MenuSkeleton />
        ) : (
          <AnimatePresence mode="wait">
            <MenuSection
              key={`${category}-${activeCategoryId ?? "all"}-${activeSubCategoryId ?? "all"}`}
              foodItems={filteredItems}
            />
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
