"use client";
import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ModeToggle } from "../themes/mood-toggle";
import { navMenu } from "@/public/constants";
import { Button } from "../ui/button";
import Link from "next/link";
import { Menu, X, ShoppingBag, MapPin } from "lucide-react";
import { AddToCart } from "../utility/add-to-cart";
import { useSelector } from "react-redux";
import Image from "next/image";
interface NavbarProps {
  solidRoutes?: string[];
}
const getRouteRegex = (pattern: string): RegExp => {
  const regexPattern = pattern
    .replace(/\[[^\]]+\]/g, "[^/]+")
    .replace(/\//g, "\\/");
  return new RegExp(`^${regexPattern}$`);
};

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [outletName, setOutletName] = useState<string | null>(null);

  const [isResMode, setIsResMode] = useState(false);

  useEffect(() => {
    const loadOutletData = async () => {
      let currentOutlet: any = null;
      const data = localStorage.getItem("user_outlet_preference");
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed?.outlet?.name) {
            setOutletName(parsed.outlet.name);
          } else if (parsed?.outletName) {
            setOutletName(parsed.outletName);
          }
          if (parsed?.outlet) {
            currentOutlet = parsed.outlet;
          }
        } catch (e) {}
      }

      if (!currentOutlet?.name) {
        try {
          const res = await fetch("/api/outlets", { cache: "no-store" });
          if (res.ok) {
            const json = await res.json();
            const outlets = json?.data?.outlets || [];
            const currentRestaurantId = json?.data?.current_restaurant_id;

            let matched;
            if (currentOutlet?.id) {
              matched = outlets.find((o: any) => String(o.id) === String(currentOutlet.id));
            } else if (data) {
              try {
                const parsed = JSON.parse(data);
                if (parsed?.outletId) {
                  matched = outlets.find((o: any) => String(o.id) === String(parsed.outletId));
                }
              } catch (e) {}
            }
            if (!matched && currentRestaurantId) {
              matched = outlets.find((o: any) => String(o.id) === String(currentRestaurantId));
            }
            if (!matched && outlets.length > 0) {
              matched = outlets[0];
            }
            if (matched?.name) {
              setOutletName(matched.name);
            }
          }
        } catch (e) {}
      }
    };

    loadOutletData();

    window.addEventListener("outlet-preference-updated", loadOutletData);
    window.addEventListener("storage", loadOutletData);

    return () => {
      window.removeEventListener("outlet-preference-updated", loadOutletData);
      window.removeEventListener("storage", loadOutletData);
    };
  }, []);

  useEffect(() => {
    const mode = sessionStorage.getItem("reservationMode");
    if (mode === "true") {
      setIsResMode(true);
    }
  }, []);

  useEffect(() => {
    if (pathname === "/reservation/drink") {
      setIsResMode(true);
      sessionStorage.setItem("reservationMode", "true");
    }
  }, [pathname]);

  const solidRoutes = [
    "/checkout",
    "/menu",
    "/payment/success",
    "/menu/[category]",
    "/reservation/[category]",
  ];
  const settings = useSelector((state: any) => state.allSettings.config);
  const hasReservation = settings?.has_reservation === true;

  // Memoize alwaysSolid - only recalculate when pathname changes
  const alwaysSolid = useMemo(() => {
    return pathname
      ? solidRoutes.some((route) => getRouteRegex(route).test(pathname))
      : false;
  }, [pathname]);

  const logoHref = useMemo(() => {
    const reservationId = searchParams.get("reservation_id");
    const key = searchParams.get("key");
    if (!reservationId) return "/";
    const params = new URLSearchParams();
    params.set("reservation_id", reservationId);
    if (key) params.set("key", key);
    return `/?${params.toString()}`;
  }, [searchParams]);

  const queryString = useMemo(() => {
    return searchParams.toString();
  }, [searchParams]);

  const activeNavMenu = useMemo(() => {
    return navMenu.map((item) => {
      let href = item.path;
      if (hasReservation && isResMode && item.path === "/menu") {
        href = "/reservation";
      }
      // Append query parameters
      if (queryString) {
        href = `${href}?${queryString}`;
      }
      return { ...item, href };
    });
  }, [hasReservation, isResMode, queryString]);

  const isSolid = scrolled || alwaysSolid;

  // Memoize navigation state - avoid recalculating on every render
  const navState = useMemo(
    () => ({
      isNavSolid: isSolid,
      textClass: isSolid
        ? "text-foreground dark:text-white"
        : "text-white",
      bgClass: isSolid
        ? "bg-card/95 backdrop-blur-md shadow-lg border-b border-border/40 dark:border-white/10"
        : "bg-transparent",
    }),
    [isSolid],
  );

  const ulRef = useRef<HTMLUListElement | null>(null);
  const [underline, setUnderline] = useState({
    left: 0,
    width: 0,
    visible: false,
  });

  // Throttled scroll handler - reduces scroll event frequency
  const handleScroll = useCallback(() => {
    const shouldBeScrolled = window.scrollY > 200;
    if (shouldBeScrolled !== scrolled) {
      setScrolled(shouldBeScrolled);
    }
  }, [scrolled]);

  const updateUnderline = useCallback(() => {
    const ul = ulRef.current;
    if (!ul) return;

    let targetPath = pathname;
    // Map reservation/drink to Menu path for the underline highlight
    if (isResMode && pathname === "/reservation/drink") {
      targetPath = "/menu";
    }

    const active = ul.querySelector(
      `[data-path="${targetPath}"]`,
    ) as HTMLElement | null;
    if (active) {
      setUnderline({
        left: active.offsetLeft,
        width: active.offsetWidth,
        visible: true,
      });
    } else {
      setUnderline((s) => ({ ...s, visible: false }));
    }
  }, [pathname, isResMode]);

  // Optimized scroll listener with RAF throttling
  useEffect(() => {
    let rafId: number | null = null;
    let isThrottled = false;

    const throttledScrollHandler = () => {
      if (isThrottled) return;
      isThrottled = true;

      rafId = requestAnimationFrame(() => {
        handleScroll();
        isThrottled = false;
      });
    };

    window.addEventListener("scroll", throttledScrollHandler, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", throttledScrollHandler);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [handleScroll]);

  // Debounced resize handler for better performance
  useEffect(() => {
    let resizeTimeout: NodeJS.Timeout;

    const debouncedResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateUnderline, 150);
    };

    updateUnderline(); // Initial call
    window.addEventListener("resize", debouncedResize);

    return () => {
      window.removeEventListener("resize", debouncedResize);
      clearTimeout(resizeTimeout);
    };
  }, [updateUnderline]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [mobileMenuOpen]);


  return (
    <>
      <nav 
        className={`fixed top-0 left-0 w-full h-14 md:h-16 z-20 transition-all duration-300 ${navState.bgClass} backdrop-blur-xs`}
      >
        <div className="w-full h-full flex justify-between items-center px-3 md:px-4">
          {/* Left Side: Hamburger (Mobile) + Logo */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Mobile Hamburger Trigger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className={`md:hidden focus:outline-none cursor-pointer ${navState.textClass}`}
            >
              <Menu className="w-5 h-5 md:w-6 md:h-6" />
            </button>

            {/* Logo - hidden on mobile, shown on desktop */}
            <Link href={logoHref} className="hidden md:block">
              <div className="relative h-12 cursor-pointer flex items-center justify-start">
                {settings?.setting?.logo ? (
                  <img
                    src={settings.setting.logo}
                    alt="Logo"
                    className="h-full w-auto object-contain"
                    style={{ display: "block", minWidth: "100px" }}
                  />
                ) : (
                  <span className={`font-bold text-lg ${navState.textClass}`}>
                    {settings?.setting?.site_name || "Restaurent"}
                  </span>
                )}
              </div>
            </Link>
          </div>

          {/* Desktop Menu (Hidden on Mobile) */}
          <ul
            ref={ulRef}
            className="hidden md:flex gap-8 items-center relative"
          >
            {activeNavMenu?.map((item: any) => {
              return (
                <li
                  key={item.name}
                  data-path={item.path}
                  className="relative px-0"
                >
                  <Link
                    href={item.href}
                    className={`${navState.textClass} text-base font-medium transition-colors px-2 py-1 rounded-md hover:text-cyellow`}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
            {/* Animated Underline */}
            <span
              aria-hidden
              className={`absolute -bottom-1 h-0.5 rounded bg-cyellow transition-all z-50 duration-300 ease-out`}
              style={{
                left: underline.visible ? `${underline.left}px` : undefined,
                width: underline.visible ? `${underline.width}px` : undefined,
                opacity: underline.visible ? 1 : 0,
              }}
            />
          </ul>

          {/* Right Side: Actions */}
          <div className="flex items-center gap-2 md:gap-3">
            <div className="flex items-center">
              <Button
                variant="ghost"
                onClick={() => window.dispatchEvent(new Event("open-outlet-popup"))}
                className={`flex items-center gap-1.5 ${navState.textClass} hover:text-cyellow hover:bg-black/10 dark:hover:bg-white/10 h-8 md:h-10 px-2 md:px-3 rounded-full cursor-pointer`}
              >
                {outletName && (
                  <span className="text-sm md:text-base font-medium truncate max-w-[120px] sm:max-w-[150px] md:max-w-[200px]">
                    {outletName}
                  </span>
                )}
                <MapPin className="w-4 h-4 md:w-5 md:h-5 shrink-0 text-cyellow" />
              </Button>
            </div>

            {/* Shopping Bag - always visible: subtle translucent bg + ring, keeps scrolled variant */}

            <AddToCart
              scrolled={scrolled}
              alwaysSolid={alwaysSolid}
              isTarget={true}
            />

            <div className="hidden md:block">
              <ModeToggle alwaysSolid={alwaysSolid} scrolled={scrolled} />
            </div>

            <Link href={hasReservation && isResMode ? `/reservation${queryString ? `?${queryString}` : ""}` : `/menu${queryString ? `?${queryString}` : ""}`}>
              <Button
                size="sm"
                className="h-9 px-4 text-xs font-black uppercase tracking-wider bg-cyellow hover:bg-cyellow/90 text-cblack rounded-full shadow-pizza border-none transition-all cursor-pointer"
              >
                Order now
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div
        className={`fixed inset-y-0 left-0 z-50 bg-cblack text-white flex flex-col transition-transform duration-300 ease-in-out md:hidden w-[85vw] max-w-[320px] shadow-2xl border-r border-white/10 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center px-3 py-3 h-14 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Menu
              onClick={() => setMobileMenuOpen(false)}
              className="w-5 h-5 text-white cursor-pointer"
            />
            {/* Logo in mobile sheet */}
            <Link href={logoHref}>
              <div className="relative h-7 cursor-pointer flex items-center justify-start">
                {settings?.setting?.logo ? (
                  <img
                    src={settings.setting.logo}
                    alt="Logo"
                    className="h-full w-auto object-contain"
                    style={{ display: "block", maxWidth: "90px" }}
                  />
                ) : (
                  <span className="font-bold text-base text-white">
                    {settings?.setting?.site_name || "Restaurent"}
                  </span>
                )}
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link href={hasReservation && isResMode ? `/reservation${queryString ? `?${queryString}` : ""}` : `/menu${queryString ? `?${queryString}` : ""}`}>
              <Button className="bg-cyellow hover:bg-cyellow/90 text-cblack font-black h-8 px-3 text-xs uppercase tracking-wide rounded-full">
                Order now
              </Button>
            </Link>
          </div>
        </div>

        {/* Mobile Links List */}
        <div className="flex-1 flex flex-col pt-6 px-5 gap-5 overflow-y-auto">
          {activeNavMenu?.map((item: any) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-white hover:text-cyellow transition-colors"
            >
              {item.name}
            </Link>
          ))}

          {/* Mobile Theme Toggle */}
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm font-medium text-white/80">Theme:</span>
            <ModeToggle alwaysSolid={alwaysSolid} scrolled={scrolled} />
          </div>
        </div>

        {/* Close Button (Bottom Center) */}
        <div className="pb-8 flex justify-center">
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-6 h-6 text-red-500 stroke-[2px]" />
          </button>
        </div>
      </div>
    </>
  );
}

export default Navbar;
