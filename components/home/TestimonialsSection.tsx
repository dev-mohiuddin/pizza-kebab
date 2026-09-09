import React from "react";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Types for our testimonials
interface Testimonial {
  id: number;
  content: string;
  name: string;
  role: string;
  rating: number;
  color: string; // Tailwind text color class for accents
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    content:
      "Lorem ipsum dolor sit amet consectetur. Suspendisse aliquet tellus adipiscing condimentum donec blandit. Dignissim nunc facilisi pretium id molestie lectus duis",
    name: "John",
    role: "Business Man",
    rating: 5,
    color: "text-amber-400", // Yellow/Orange
  },
  {
    id: 2,
    content:
      "Lorem ipsum dolor sit amet consectetur. Suspendisse aliquet tellus adipiscing condimentum donec blandit. Dignissim nunc facilisi pretium id molestie lectus duis.",
    name: "John",
    role: "Business Man",
    rating: 4,
    color: "text-red-400", // Salmon/Red
  },
  {
    id: 3,
    content:
      "Lorem ipsum dolor sit amet consectetur. Suspendisse aliquet tellus adipiscing condimentum donec blandit. Dignissim nunc facilisi pretium id molestie lectus duis.",
    name: "John",
    role: "Business Man",
    rating: 5,
    color: "text-pink-400", // Pink/Magenta
  },
];

export default function TestimonialsSection() {
  return (
    <section className="w-full bg-white dark:bg-zinc-950 py-20 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-20 space-y-4">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-gray-800 dark:text-gray-200 uppercase">
              Features
            </span>
            <div className="w-12 h-0.5 bg-orange-400 rounded-full" />
          </div>

          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-4">
            Why people choose us?
          </h2>

          <p className="max-w-2xl text-gray-500 dark:text-gray-400 text-sm md:text-base leading-relaxed">
            Lorem ipsum dolor sit amet consectetur. Dolor elit vitae nunc
            varius. Facilisis eget cras sit semper sit enim. Turpis aliquet at
            ac eu donec ut. Sagittis vestibulum at quis non massa netus.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 pt-10">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="relative mt-8 lg:mt-0">
              {/* Floating Quote Bubble */}
              <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 z-10">
                <div className="w-20 h-20 bg-white dark:bg-zinc-900 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.08)] flex items-center justify-center">
                  <span
                    className={cn(
                      "text-5xl font-serif leading-none mt-4",
                      testimonial.color
                    )}
                  >
                    “
                  </span>
                </div>
              </div>

              {/* Card Content */}
              <Card className="border-none shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-none dark:bg-zinc-900 bg-white rounded-3xl overflow-visible h-full">
                <CardContent className="pt-16 pb-8 px-8 flex flex-col items-center text-center h-full">
                  <p className="text-gray-500 dark:text-gray-400 text-[15px] leading-relaxed mb-8">
                    “{testimonial.content}”
                  </p>

                  <div className="mt-auto flex flex-col items-center gap-1">
                    {/* Stars */}
                    <div className="flex gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-4 h-4 fill-current",
                            i < testimonial.rating
                              ? testimonial.color
                              : "text-gray-200 dark:text-zinc-700"
                          )}
                          strokeWidth={0}
                        />
                      ))}
                    </div>

                    {/* Author Info */}
                    <h4 className="font-bold text-gray-900 dark:text-gray-100 text-sm">
                      {testimonial.name}
                    </h4>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {testimonial.role}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Pagination Dots */}
        <div className="flex justify-center items-center gap-2 mt-16">
          <button
            className="w-2.5 h-2.5 rounded-full bg-orange-400 transition-all hover:bg-orange-500"
            aria-label="Go to slide 1"
          />
          <button
            className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-zinc-700 transition-all hover:bg-gray-400"
            aria-label="Go to slide 2"
          />
          <button
            className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-zinc-700 transition-all hover:bg-gray-400"
            aria-label="Go to slide 3"
          />
        </div>
      </div>
    </section>
  );
}
