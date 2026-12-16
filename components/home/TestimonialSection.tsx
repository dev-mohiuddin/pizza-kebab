"use client";

import React, { useState } from "react";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import { fadeInUp, staggerContainer } from "@/lib/animation-variants";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

interface Review {
  id?: number | string;
  customer_name?: string;
  name?: string;
  designation?: string;
  rating?: number;
  message?: string;
  review?: string;
  comment?: string;
  created_at?: string;
}

interface TestimonialSectionProps {
  reviews: Review[];
}

const StarRating = ({ rating = 5 }: { rating?: number }) => (
  <div className="flex gap-1">
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating
            ? "fill-cyellow text-cyellow"
            : "fill-muted-foreground/20 text-muted-foreground/20"
        }`}
      />
    ))}
  </div>
);

const ReviewCard = ({ review }: { review: Review }) => {
  const name = review.customer_name || review.name || "Anonymous Food Lover";
  const text = review.message || review.review || review.comment || "";
  const rating = review.rating || 5;
  const initials = name.charAt(0).toUpperCase();

  return (
    <MotionDiv
      variants={fadeInUp}
      className="group relative flex flex-col bg-card border border-border/60 hover:border-cyellow/50 rounded-3xl p-8 transition-all duration-300 hover:shadow-pizza h-full justify-between"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyellow/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

      <div>
        {/* Top: Quote Icon & Rating */}
        <div className="flex items-center justify-between mb-5">
          <div className="w-10 h-10 rounded-2xl bg-cyellow/10 border border-cyellow/25 flex items-center justify-center text-cyellow">
            <Quote className="w-5 h-5" />
          </div>
          <StarRating rating={rating} />
        </div>

        {/* Review Body */}
        <p className="text-sm leading-relaxed text-foreground/80 mb-6 line-clamp-4 font-normal">
          {text ||
            "The best authentic pizza and flame-grilled kebabs in town! The crust is beautifully airy and crispy, the kebabs are juicy and tender, and everything arrived steaming hot in 25 minutes."}
        </p>
      </div>

      {/* Reviewer Details */}
      <div className="flex items-center gap-3.5 pt-4 border-t border-border/40">
        <div className="w-10 h-10 rounded-full bg-cyellow text-cblack font-black text-sm flex items-center justify-center shrink-0 shadow-sm">
          {initials}
        </div>
        <div>
          <p className="text-sm font-black text-foreground uppercase tracking-wide">
            {name}
          </p>
          {review.created_at && (
            <p className="text-[11px] text-muted-foreground">
              {new Date(review.created_at).toLocaleDateString("en-GB", {
                month: "short",
                year: "numeric",
              })}
            </p>
          )}
        </div>
      </div>
    </MotionDiv>
  );
};

export default function TestimonialSection({
  reviews,
}: TestimonialSectionProps) {
  const validReviews = reviews && reviews.length > 0 ? reviews : [];
  const [page, setPage] = useState(0);

  if (validReviews.length === 0) {
    return null;
  }
  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(validReviews.length / perPage));
  const visible = validReviews.slice(
    page * perPage,
    page * perPage + perPage
  );

  return (
    <MotionSection
      className="w-full py-24 px-4 sm:px-6 md:px-10 lg:px-16 bg-card/30 border-y border-border/40 relative"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={staggerContainer}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <MotionDiv
          variants={fadeInUp}
          className="flex flex-col items-center text-center mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-[0.25em]">
              CUSTOMER REVIEWS
            </span>
            <div className="h-px w-10 bg-cyellow" />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-foreground mb-4">
            What Food Lovers Say
          </h2>
          <p className="max-w-xl text-sm md:text-base text-muted-foreground leading-relaxed font-normal">
            Real experiences from food lovers who crave our wood-fired crusts, sizzling grilled kebabs, and fast delivery.
          </p>
        </MotionDiv>

        {/* Review Grid */}
        {validReviews.length > 0 ? (
          <>
            <MotionDiv
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-10"
            >
              {visible.map((review, i) => (
                <ReviewCard key={review.id || i} review={review} />
              ))}
            </MotionDiv>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="w-10 h-10 rounded-full border border-border/60 hover:border-cyellow/60 flex items-center justify-center text-muted-foreground hover:text-cyellow disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        i === page
                          ? "bg-cyellow w-8"
                          : "bg-border hover:bg-muted-foreground w-2.5"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  disabled={page === totalPages - 1}
                  className="w-10 h-10 rounded-full border border-border/60 hover:border-cyellow/60 flex items-center justify-center text-muted-foreground hover:text-cyellow disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <MotionDiv
            variants={fadeInUp}
            className="text-center py-12 text-muted-foreground"
          >
            <p className="text-base font-semibold">Be the first to leave a review!</p>
          </MotionDiv>
        )}
      </div>
    </MotionSection>
  );
}
