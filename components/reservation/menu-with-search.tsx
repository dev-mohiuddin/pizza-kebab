"use client";
import React, { useState, useMemo, use, Suspense, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import SearchArea from "./search-area";
import MenuSection from "./menu-item";
import { AnimatePresence } from "framer-motion";
import { useDebounce } from "@/lib/hooks";
import { MenuSkeleton } from "../common/product-card";
import { getMenuItemsByCtgId, getReservationDetails } from "@/lib/api/server-api";
import { setLoading, setReservationData, setError } from "@/redux/slices/reservation-details-slice";
import { cn, formatLabel, toTitleCase } from "@/lib/utils";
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

export interface CategoryPathItem {
  id: number;
  name: string;
}

interface CategoryStep {
  id: number;
  name: string;
  items: any[];
  subCategories: any[];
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

  const [categoryPath, setCategoryPath] = useState<CategoryPathItem[]>([]);
  const [resetKey, setResetKey] = useState(0);

  const navigateRef = useRef<((index: number | null) => void) | null>(null);

  // When category slug or menuItemId changes, reset path and search
  useEffect(() => {
    setCategoryPath([]);
    setSearchQuery("");
  }, [category, menuItemId]);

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

  const handleBreadcrumbClick = (index: number | null) => {
    if (navigateRef.current) {
      navigateRef.current(index);
    } else {
      setCategoryPath([]);
      setResetKey((prev) => prev + 1);
    }
  };

  const breadcrumb = (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      {/* Root Main Menu item - prominent and slightly larger */}
      <button
        onClick={() => handleBreadcrumbClick(null)}
        className={cn(
          "text-xl sm:text-2xl font-bold tracking-tight transition-colors cursor-pointer",
          categoryPath.length === 0
            ? "text-cyellow"
            : "text-foreground hover:text-cyellow",
        )}
      >
        {toTitleCase(category)}
      </button>

      {categoryPath.map((step, index) => {
        const isLast = index === categoryPath.length - 1;
        const textSizeClass =
          index === 0
            ? "text-base sm:text-lg font-medium"
            : "text-sm sm:text-base font-normal";

        return (
          <span key={`${step.id}-${index}`} className="flex items-center gap-1.5 sm:gap-2">
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground/40 shrink-0" />
            <button
              onClick={() => handleBreadcrumbClick(index)}
              className={cn(
                "transition-colors text-left",
                textSizeClass,
                isLast
                  ? "text-cyellow font-semibold cursor-default"
                  : "text-muted-foreground hover:text-foreground cursor-pointer",
              )}
              disabled={isLast}
            >
              {toTitleCase(step.name)}
            </button>
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[50vh] space-y-6">
      {/* SearchArea stays OUTSIDE Suspense */}
      <SearchArea
        title={breadcrumb}
        categoryName={
          categoryPath.length > 0
            ? toTitleCase(categoryPath[categoryPath.length - 1].name)
            : "General Items"
        }
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <Suspense fallback={<MenuSkeleton />}>
        <FilteredMenuContent
          key={`${category}-${menuItemId}-${resetKey}`}
          menuDataPromise={menuDataPromise}
          debouncedSearch={debouncedSearch}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          category={category}
          menuItemId={menuItemId}
          onPathChange={setCategoryPath}
          onRegisterNavigate={(fn) => {
            navigateRef.current = fn;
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
  onPathChange,
  onRegisterNavigate,
}: {
  menuDataPromise: Promise<MenuData>;
  debouncedSearch: string;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  category: string;
  menuItemId?: number;
  onPathChange: (path: CategoryPathItem[]) => void;
  onRegisterNavigate: (fn: (index: number | null) => void) => void;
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
  const initialCategories = useMemo(() => {
    return initialData?.categories && initialData.categories.length > 0
      ? initialData.categories
      : initialData?.subCategories ?? [];
  }, [initialData]);

  const [categorySteps, setCategorySteps] = useState<CategoryStep[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedCategoryItems, setSelectedCategoryItems] = useState<any[] | null>(null);
  const [isLoadingCategory, setIsLoadingCategory] = useState(false);

  const reservationId = searchParams.get("reservation_id");
  const reservationKey = searchParams.get("key");

  // In-memory cache for category and subcategory responses
  const categoryCache = useRef<Record<number, { items: any[]; subCategories: any[] }>>({});

  // Register navigation handler so breadcrumb clicks jump to exact level
  useEffect(() => {
    onRegisterNavigate((targetIndex: number | null) => {
      if (targetIndex === null || targetIndex < 0) {
        setCategorySteps([]);
        setSelectedCategoryId(null);
        setSelectedCategoryItems(null);
        onPathChange([]);
      } else {
        setCategorySteps((prev) => {
          const nextSteps = prev.slice(0, targetIndex + 1);
          setSelectedCategoryId(null);
          setSelectedCategoryItems(null);
          onPathChange(nextSteps.map((s) => ({ id: s.id, name: s.name })));
          return nextSteps;
        });
      }
    });
  }, [onRegisterNavigate, onPathChange]);

  const handleGeneralOrParentClick = () => {
    setSelectedCategoryId(null);
    setSelectedCategoryItems(null);
    if (categorySteps.length === 0) {
      onPathChange([]);
    } else {
      onPathChange(categorySteps.map((s) => ({ id: s.id, name: s.name })));
    }
  };

  const handleCategorySelect = async (id: number, name: string) => {
    if (!menuItemId) return;
    if (selectedCategoryId === id) return;

    let fetchedItems: any[] = [];
    let fetchedSubCategories: any[] = [];

    const cached = categoryCache.current[id];
    if (cached) {
      fetchedItems = cached.items;
      fetchedSubCategories = cached.subCategories;
    } else {
      setIsLoadingCategory(true);
      try {
        const data = await getMenuItemsByCtgId(
          menuItemId,
          id,
          reservationId,
          reservationKey,
          "reservation",
        );
        fetchedItems = data?.items ?? [];
        fetchedSubCategories = data?.subCategories ?? [];

        categoryCache.current[id] = {
          items: fetchedItems,
          subCategories: fetchedSubCategories,
        };
      } catch (error) {
        console.error("Failed to load category items", error);
      } finally {
        setIsLoadingCategory(false);
      }
    }

    if (fetchedSubCategories.length > 0) {
      // Has subcategories -> drill down into new row level
      const newStep: CategoryStep = {
        id,
        name,
        items: fetchedItems,
        subCategories: fetchedSubCategories,
      };
      const nextSteps = [...categorySteps, newStep];
      setCategorySteps(nextSteps);
      setSelectedCategoryId(null);
      setSelectedCategoryItems(null);
      onPathChange(nextSteps.map((s) => ({ id: s.id, name: s.name })));
    } else {
      // Leaf category with NO subcategories -> stay on current row and mark active
      setSelectedCategoryId(id);
      setSelectedCategoryItems(fetchedItems);
      onPathChange([
        ...categorySteps.map((s) => ({ id: s.id, name: s.name })),
        { id, name },
      ]);
    }
  };

  const currentItems = useMemo(() => {
    if (selectedCategoryId !== null && selectedCategoryItems !== null) {
      return selectedCategoryItems;
    }
    if (categorySteps.length === 0) {
      return initialItems;
    }
    return categorySteps[categorySteps.length - 1].items ?? [];
  }, [selectedCategoryId, selectedCategoryItems, categorySteps, initialItems]);

  const filteredItems = useMemo(() => {
    if (!debouncedSearch.trim()) return currentItems;
    const query = debouncedSearch.toLowerCase();
    return currentItems.filter((item: any) => {
      const name = item?.name?.toLowerCase() || "";
      const description = item?.description?.toLowerCase() || "";
      return name.includes(query) || description.includes(query);
    });
  }, [currentItems, debouncedSearch]);

  const visibleTopCategories = useMemo(() => {
    return initialCategories ?? [];
  }, [initialCategories]);

  // Categories to show in the current row
  const visibleCategoriesInRow = useMemo(() => {
    if (categorySteps.length === 0) {
      return visibleTopCategories;
    }
    const currentStep = categorySteps[categorySteps.length - 1];
    return currentStep?.subCategories ?? [];
  }, [categorySteps, visibleTopCategories]);

  // Direct items at this level: root "General Items" or parent "All [Category]"
  const currentLevelDirectItems = useMemo(() => {
    if (categorySteps.length === 0) {
      return initialItems;
    }
    return categorySteps[categorySteps.length - 1].items ?? [];
  }, [categorySteps, initialItems]);

  const showGeneralOrParentItems = currentLevelDirectItems.length > 0;

  const shouldAutoOpenFirstCategory =
    Boolean(menuItemId) &&
    !isLoadingCategory &&
    selectedCategoryId === null &&
    !showGeneralOrParentItems &&
    visibleCategoriesInRow.length > 0;

  const handleCategorySelectRef = useRef(handleCategorySelect);
  handleCategorySelectRef.current = handleCategorySelect;

  // If this level has no direct items, open the first category that has items
  useEffect(() => {
    if (!shouldAutoOpenFirstCategory) return;
    const firstCategory = visibleCategoriesInRow[0];
    if (!firstCategory?.id) return;
    void handleCategorySelectRef.current(firstCategory.id, firstCategory.name);
  }, [shouldAutoOpenFirstCategory, visibleCategoriesInRow]);

  return (
    <div className="space-y-6">
      {/* Always a SINGLE Row of categories */}
      {visibleCategoriesInRow.length > 0 && (
        <div className="w-full pb-2">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1">
            {/* First button: "General Items" at root, or "All [Category Name]" at sub-levels */}
            {showGeneralOrParentItems && (
              <button
                onClick={handleGeneralOrParentClick}
                className={cn(
                  "px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm rounded-full border transition-all whitespace-nowrap cursor-pointer",
                  selectedCategoryId === null
                    ? "font-semibold border-cyellow bg-cyellow text-white shadow-2xs"
                    : "font-medium border-border bg-background text-muted-foreground hover:text-foreground hover:border-cyellow/60 hover:bg-muted/40"
                )}
              >
                {categorySteps.length === 0
                  ? "General Items"
                  : `All ${toTitleCase(categorySteps[categorySteps.length - 1].name)}`}
              </button>
            )}

            {/* Sibling Categories in the current row */}
            {visibleCategoriesInRow.map((item: any) => {
              const isActive = selectedCategoryId === item?.id;
              return (
                <button
                  key={item?.id}
                  onClick={() => handleCategorySelect(item?.id, item?.name)}
                  className={cn(
                    "px-3 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm rounded-full border transition-all whitespace-nowrap cursor-pointer",
                    isActive
                      ? "font-semibold border-cyellow bg-cyellow text-white shadow-2xs"
                      : "font-medium border-border bg-background text-muted-foreground hover:text-foreground hover:border-cyellow/60 hover:bg-muted/40"
                  )}
                >
                  {toTitleCase(item?.name)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Food Items Section */}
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

        {isLoadingCategory || shouldAutoOpenFirstCategory ? (
          <MenuSkeleton />
        ) : (
          <AnimatePresence mode="wait">
            <MenuSection
              key={`${category}-${categorySteps.map((s) => s.id).join("-") || "general"}-${selectedCategoryId ?? "root"}`}
              foodItems={filteredItems}
            />
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
