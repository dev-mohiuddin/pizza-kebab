"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import DeliveryErrorPopup from "@/components/utility/outlet-error-popup";

type OutletLocation = {
  address_line_1?: string | null;
  address_line_2?: string | null;
  city?: string | null;
  postcode?: string | null;
};

type Outlet = {
  id: number;
  name: string;
  legal_name?: string | null;
  phone?: string | null;
  mobile?: string | null;
  email?: string | null;
  website?: string | null;
  online_ordering_status?: string | null;
  address?: string | null;
  location?: OutletLocation | null;
};

type OutletsApiResponse = {
  status?: string;
  message?: string;
  data?: {
    outlets?: Outlet[];
  };
};

type DeliveryAvailabilityResponse = {
  status?: string;
  message?: string;
  data?: {
    website?: string | null;
    deliverable?: boolean;
    reason?: string | null;
  };
};

const OUTLET_PREFERENCE_KEY = "user_outlet_preference";

function OutletPopupSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32 sm:w-40" />
        <Skeleton className="h-10 sm:h-12 w-full rounded-md" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-24 sm:w-28" />
        <Skeleton className="h-10 sm:h-12 w-full rounded-md" />
      </div>

      <Skeleton className="h-10 sm:h-12 w-full rounded-md" />
    </div>
  );
}

export default function OutletPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoadingOutlets, setIsLoadingOutlets] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [outletId, setOutletId] = useState("");
  const [postCode, setPostCode] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [formError, setFormError] = useState("");
  const [fetchError, setFetchError] = useState("");
  const [showDeliveryError, setShowDeliveryError] = useState(false);
  const [noticePopupDone, setNoticePopupDone] = useState(false);

  const selectedOutlet = outlets.find(
    (item) => String(item.id) === String(outletId)
  );

  // Wait for notice popup to close before showing outlet popup
  useEffect(() => {
    const handleNoticeClosed = () => setNoticePopupDone(true);
    window.addEventListener("notice-popup-closed", handleNoticeClosed);
    return () => window.removeEventListener("notice-popup-closed", handleNoticeClosed);
  }, []);

  useEffect(() => {
    setIsMounted(true);
    let isActive = true;
    
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const passedPreference = params.get("user_outlet_preference");
      if (passedPreference) {
        try {
          const preference = JSON.parse(decodeURIComponent(passedPreference));
          localStorage.setItem(OUTLET_PREFERENCE_KEY, JSON.stringify(preference));
          window.dispatchEvent(new Event("outlet-preference-updated"));
        } catch (e) {
          console.error("Failed to parse passed preference:", e);
        }

        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete("user_outlet_preference");
        window.history.replaceState({}, "", newUrl.toString());
      }
    }

    const savedData = localStorage.getItem(OUTLET_PREFERENCE_KEY);

    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        if (parsedData?.outletId) {
          setOutletId(String(parsedData.outletId));
        }
        if (parsedData?.postcode) {
          setPostCode(String(parsedData.postcode));
        }
      } catch {
        localStorage.removeItem(OUTLET_PREFERENCE_KEY);
      }
    }

    if (!savedData) {
      // Only show popup if there are multiple outlets (will be set after loading)
      // For now, we'll check after outlets load
    }

    const loadOutlets = async () => {
      try {
        if (!isActive) return;
        setIsLoadingOutlets(true);
        setFetchError("");

        const response = await fetch("/api/outlets", {
          method: "GET",
          cache: "no-store",
        });

        if (!isActive) return;

        const payload = (await response.json()) as OutletsApiResponse;

        if (!response.ok || payload?.status === "failure") {
          throw new Error(payload?.message || "Unable to load outlets.");
        }

        const nextOutlets = Array.isArray(payload?.data?.outlets)
          ? payload.data.outlets
          : [];

        setOutlets(nextOutlets);

        // If only 1 outlet and no saved preference, auto-select it without showing popup
        if (nextOutlets.length === 1 && !outletId) {
          setOutletId(String(nextOutlets[0].id));
          // Save preference automatically
          const preference = {
            outletId: String(nextOutlets[0].id),
            outletName: nextOutlets[0].name,
            postcode: "",
            deliverable: true,
            outlet: nextOutlets[0] || null,
            checkedAt: new Date().toISOString(),
          };
          localStorage.setItem(OUTLET_PREFERENCE_KEY, JSON.stringify(preference));
          window.dispatchEvent(new Event("outlet-preference-updated"));
        } else if (!savedData && nextOutlets.length > 1) {
          // Will show popup after notice popup is done (handled in separate effect)
        }

        if (!outletId && nextOutlets.length === 1) {
          setOutletId(String(nextOutlets[0].id));
        }
      } catch (error) {
        if ((error as Error)?.name === "AbortError") {
          return;
        }

        setOutlets([]);
        setFetchError(
          error instanceof Error
            ? error.message
            : "Unable to load outlets right now."
        );
      } finally {
        if (!isActive) return;
        setIsLoadingOutlets(false);
      }
    };

    void loadOutlets();

    return () => {
      isActive = false;
    };
  }, []);

  // Open outlet popup after notice popup is closed or manual event is triggered
  useEffect(() => {
    const handleOpenPopup = () => setIsOpen(true);
    window.addEventListener("open-outlet-popup", handleOpenPopup);

    if (noticePopupDone && !isOpen) {
      const savedData = localStorage.getItem(OUTLET_PREFERENCE_KEY);
      if (!savedData && outlets.length > 1) {
        setIsOpen(true);
      }
    }

    return () => {
      window.removeEventListener("open-outlet-popup", handleOpenPopup);
    };
  }, [noticePopupDone, outlets, isOpen]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setFormError("");

    if (!outletId) {
      setFormError("Please select an outlet first.");
      return;
    }

    const normalizedPostcode = postCode.trim().toUpperCase().replace(/\s+/g, "");

    const savedData = localStorage.getItem(OUTLET_PREFERENCE_KEY);
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        const savedOutletId = parsedData?.outletId ? String(parsedData.outletId) : "";
        const savedPostcode = parsedData?.postcode ? String(parsedData.postcode).trim().toUpperCase().replace(/\s+/g, "") : "";
        
        if (savedOutletId === outletId && savedPostcode === normalizedPostcode) {
          setIsOpen(false);
          return;
        }
      } catch (e) {
        // Ignored
      }
    }

    try {
      setIsSubmitting(true);

      let websiteUrl = selectedOutlet?.website || "";
      let isDeliverable = true;

      if (normalizedPostcode) {
        const response = await fetch(
          `/api/delivery-availability?postcode=${encodeURIComponent(normalizedPostcode)}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const payload = (await response.json()) as DeliveryAvailabilityResponse;

        if (!response.ok || payload?.status === "failure") {
          throw new Error(payload?.message || "Unable to verify delivery availability.");
        }

        websiteUrl = payload?.data?.website || websiteUrl;
        isDeliverable = !!payload?.data?.deliverable;

        if (!isDeliverable) {
          const preference = {
            outletId,
            outletName: selectedOutlet?.name || "",
            postcode: normalizedPostcode,
            deliverable: false,
            outlet: selectedOutlet || null,
            checkedAt: new Date().toISOString(),
          };

          localStorage.setItem(OUTLET_PREFERENCE_KEY, JSON.stringify(preference));
          window.dispatchEvent(new Event("outlet-preference-updated"));
          setIsOpen(false);
          setShowDeliveryError(true);
          return;
        }
      }

      const preference = {
        outletId,
        outletName: selectedOutlet?.name || "",
        postcode: normalizedPostcode,
        deliverable: isDeliverable,
        outlet: selectedOutlet || null,
        checkedAt: new Date().toISOString(),
      };

      localStorage.setItem(OUTLET_PREFERENCE_KEY, JSON.stringify(preference));
      window.dispatchEvent(new Event("outlet-preference-updated"));
      setIsOpen(false);

      if (websiteUrl) {
        try {
          const targetUrl = new URL(websiteUrl);
          targetUrl.searchParams.set(
            "user_outlet_preference",
            encodeURIComponent(JSON.stringify(preference))
          );
          
          if (typeof window !== "undefined") {
            const hasAcceptedCookie = localStorage.getItem("cookieAccepted");
            if (hasAcceptedCookie === "true") {
              targetUrl.searchParams.set("cookieAccepted", "true");
            }
          }
          
          if (targetUrl.origin !== window.location.origin) {
            window.location.href = targetUrl.toString();
          }
        } catch (e) {
          window.location.href = websiteUrl;
        }
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isMounted) return null;

  return (
    <>
      <DeliveryErrorPopup
        isOpen={showDeliveryError}
        onClose={() => {
          setShowDeliveryError(false);
          setIsOpen(true);
        }}
        onViewOutlet={() => {
          setShowDeliveryError(false);
          setIsOpen(true);
        }}
      />

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="sm:max-w-140 rounded-2xl border border-border/60 bg-background p-4 shadow-2xl sm:p-8 max-h-[90dvh] overflow-y-auto"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <DialogHeader className="mb-2 text-left">
            <DialogTitle className="text-lg sm:text-2xl font-semibold tracking-tight text-foreground">
              Select your Nearest Outlet
            </DialogTitle>
          </DialogHeader>

          {isLoadingOutlets ? (
            <OutletPopupSkeleton />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div className="space-y-2">
                <Label htmlFor="outlet" className="text-sm font-medium text-foreground/80">
                  Select Outlet
                </Label>
                <Select onValueChange={setOutletId} value={outletId}>
                  <SelectTrigger
                    id="outlet"
                    className="h-12 w-full border-border/80 bg-background"
                  >
                    <SelectValue placeholder="Select Outlet" />
                  </SelectTrigger>
                  <SelectContent>
                    {outlets.map((item) => (
                      <SelectItem key={item.id} value={String(item.id)}>
                        <span className="flex flex-col items-start gap-0.5">
                          <span>{item.name}</span>
                          {item.location?.postcode ? (
                            <span className="text-xs text-muted-foreground">
                              {item.location.city || ""}
                              {item.location.city && item.location.postcode ? " • " : ""}
                              {item.location.postcode}
                            </span>
                          ) : null}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {outletId ? (
                <div className="space-y-2">
                  <Label htmlFor="postcode" className="text-sm font-medium text-foreground/80">
                    Your Post code
                  </Label>
                  <Input
                    id="postcode"
                    placeholder="Enter your post code"
                    value={postCode}
                    onChange={(e) => setPostCode(e.target.value)}
                    className="h-10 sm:h-12 w-full border-border/80 placeholder:text-muted-foreground/60 text-sm sm:text-base"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Select an outlet to continue.
                </p>
              )}

              {fetchError ? (
                <p className="text-sm text-destructive">{fetchError}</p>
              ) : null}

              {formError ? (
                <p className="text-sm text-destructive">{formError}</p>
              ) : null}

              {!outlets.length ? (
                <p className="text-sm text-muted-foreground">
                  No outlets are available right now.
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={isSubmitting || !outlets.length || !outletId}
                className="h-10 sm:h-12 w-full bg-cyellow hover:bg-cyellow/90 text-cblack text-sm sm:text-base font-black uppercase tracking-wider rounded-xl shadow-pizza transition-all disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Checking availability..." : "Continue"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
