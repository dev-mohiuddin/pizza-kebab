import React from "react";
import AboutContent from "@/components/about/about-content";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Authentic Pizza & Sizzling Kebabs",
  description: "Learn about our artisan dough, wood-fired oven, flame-grilled skewers, and passion for authentic pizzas & kebabs.",
};

export default function About() {
  return <AboutContent />;
}
