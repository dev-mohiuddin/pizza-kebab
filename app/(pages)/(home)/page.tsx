import React from "react";
import Hero from "@/components/home/hero";
import FeatureSection from "@/components/home/feature-section";
import ReservationForm from "@/components/home/ReservationForm";
import WhyChooseUsSection from "@/components/home/WhyChooseUsSection";
import ExploreFoods from "@/components/home/ExploreFoods";
import OpeningHoursSection from "@/components/home/OpeningHoursSection";
import TestimonialSection from "@/components/home/TestimonialSection";
import NewsletterSection from "@/components/home/NewsletterSection";
import { getReviews } from "@/lib/api/review";

async function Home() {
  const reviewsData = await getReviews();
  const reviews = reviewsData?.data?.reviews || [];

  return (
    <div className="w-full">
      <Hero />
      <FeatureSection />
      <WhyChooseUsSection />
      <ExploreFoods />
      <OpeningHoursSection />
      <ReservationForm />
      <TestimonialSection reviews={reviews} />
      <NewsletterSection />
    </div>
  );
}

export default Home;
