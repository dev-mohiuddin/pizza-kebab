"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import Image from "next/image";
import "swiper/css";
import "swiper/css/pagination";

// Auto-height for swiper slides
const swiperAutoHeightCSS = `
.notice-swiper { overflow: hidden !important; }
.notice-swiper .swiper-slide { height: auto !important; width: 100% !important; }
.notice-swiper .swiper-wrapper { width: 100% !important; }
`;

interface Notice {
  id: number;
  message: string;
  file_manager_url?: string | null;
  status?: boolean;
}

export default function NoticePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<any>(null);
  const hasDispatchedRef = useRef(false);

  useEffect(() => {
    let isActive = true;

    const fetchNotices = async () => {
      try {
        const response = await fetch("/api/notices", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (!isActive) return;

        if (data?.status === "success" && Array.isArray(data?.data?.notices)) {
          // Filter only active notices
          const activeNotices = data.data.notices.filter(
            (n: Notice) => n?.status !== false
          );
          setNotices(activeNotices);

          // Show popup every time the website is loaded via URL (full page load)
          if (activeNotices.length > 0) {
            setIsOpen(true);
          }
        }
      } catch (error) {
        if (!isActive) return;
        setNotices([]);
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void fetchNotices();

    return () => {
      isActive = false;
    };
  }, []);

  // Dispatch notice-popup-closed event when loading is finished and there are no notices.
  // This is placed in a useEffect to avoid updating state in other components (like OutletPopup) during render.
  useEffect(() => {
    if (!isLoading && notices.length === 0) {
      if (!hasDispatchedRef.current) {
        hasDispatchedRef.current = true;
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("notice-popup-closed"));
        }
      }
    }
  }, [isLoading, notices]);

  const handleClose = () => {
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent("notice-popup-closed"));
  };

  if (isLoading || notices.length === 0) {
    return null;
  }

  const hasMultiple = notices.length > 1;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: swiperAutoHeightCSS }} />
      <Dialog open={isOpen} onOpenChange={(open) => { if (!open) return; }}>
      <DialogContent
        className="sm:max-w-175 rounded-2xl border border-border/60 bg-background p-0 shadow-2xl max-h-[90dvh] overflow-y-auto"
        showCloseButton={false}
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        {/* Header */}
        <DialogHeader className="px-5 pt-5 pb-3 flex flex-row items-center justify-between border-b border-border/30">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-[0.2em] uppercase text-cyellow">
              Notice
            </span>
            {hasMultiple && (
              <span className="text-xs text-muted-foreground">
                {activeIndex + 1} / {notices.length}
              </span>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-full hover:bg-muted transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          <DialogTitle className="sr-only">Notice</DialogTitle>
        </DialogHeader>

        {/* Body */}
        <div className="relative">
          <Swiper
            modules={[Pagination, Autoplay]}
            spaceBetween={0}
            slidesPerView={1}
            autoHeight={true}
            pagination={hasMultiple ? { clickable: true } : false}
            autoplay={
              hasMultiple
                ? { delay: 10000, disableOnInteraction: false }
                : false
            }
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
            className="notice-swiper"
          >
            {notices?.map((notice) => (
              <SwiperSlide key={notice?.id}>
                <div className="flex flex-col">
                  {/* Text Section - Top (only if message exists) */}
                  {notice?.message && (
                    <div
                      className={`px-5 py-5 overflow-y-auto ${
                        notice?.file_manager_url
                          ? "max-h-50"
                          : "max-h-[70dvh]"
                      }`}
                    >
                      <p className="text-sm sm:text-base leading-relaxed text-foreground break-all">
                        {notice?.message}
                      </p>
                    </div>
                  )}

                  {/* Image Section - Bottom (only if image URL exists) */}
                  {notice?.file_manager_url && (
                    <div className="relative w-full h-48 sm:h-56 mt-5">
                      <Image
                        src={notice.file_manager_url}
                        alt="Notice"
                        fill
                        unoptimized
                        className="object-contain"
                        sizes="(max-width: 768px) 100vw, 700px"
                      />
                    </div>
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border/30 flex items-center justify-between gap-3 bg-muted/10">
          {hasMultiple ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => swiperRef.current?.slidePrev()}
                className="p-1.5 rounded-full bg-background hover:bg-muted border border-border/50 transition-colors"
                aria-label="Previous notice"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => swiperRef.current?.slideNext()}
                className="p-1.5 rounded-full bg-background hover:bg-muted border border-border/50 transition-colors"
                aria-label="Next notice"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">
              Important announcement
            </span>
          )}
          <Button
            onClick={handleClose}
            size="sm"
            className="bg-cyellow hover:bg-cyellow/90 text-cblack font-black uppercase tracking-wider rounded-full shadow-pizza px-6"
          >
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}