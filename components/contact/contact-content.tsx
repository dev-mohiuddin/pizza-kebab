"use client";

import React, { useState } from "react";
import { contactBg } from "@/public";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mail, PhoneCall, MapPin, Send, CheckCircle2, Flame, UtensilsCrossed, Clock } from "lucide-react";
import { MotionDiv, MotionSection } from "@/components/ui/motion";
import {
  pageTransition,
  staggerContainer,
  cardHover,
  textReveal,
  fadeInUp,
} from "@/lib/animation-variants";
import { useSelector } from "react-redux";
import { toast } from "sonner";

export default function ContactContent() {
  const settings = useSelector((state: any) => state.allSettings.config);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "general",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate brief submission delay
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    setSubmitted(true);
    toast.success("Thank you! Your message has been received. We will get back to you shortly.");
  };

  const contactTiles = [
    {
      label: "Email Address",
      detail: settings?.setting?.contact_email || "contact@pizzaandkebab.com",
      Icon: Mail,
    },
    {
      label: "Call Our Restaurant",
      detail: settings?.setting?.contact_phone || "0123-456-7890",
      Icon: PhoneCall,
    },
    {
      label: "Visit Our Restaurant",
      detail: settings?.setting?.contact_address || "123 Main Street, Food City",
      Icon: MapPin,
    },
  ];

  return (
    <MotionDiv
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={pageTransition}
      className="w-full bg-background text-foreground font-sans food-pattern-bg"
    >
      {/* Hero Header Banner */}
      <div
        className="relative w-full h-[50vh] bg-cover bg-center"
        style={{ backgroundImage: `url(${contactBg.src})` }}
      >
        <div className="absolute inset-0 bg-black/45 dark:bg-black/75 transition-colors duration-300" />
        <MotionDiv
          variants={textReveal}
          className="relative px-4 z-10 flex flex-col items-center justify-center h-full text-white text-center"
        >
          <h1 className="text-4xl md:text-5xl xl:text-6xl font-black uppercase tracking-tight">
            Contact Us
          </h1>
          <p className="mt-3 text-base sm:text-lg text-white/80 max-w-lg">
            Have questions about our menu, pizza & kebab catering, party reservations, or delivery? We'd love to hear from you!
          </p>
        </MotionDiv>
      </div>

      <MotionSection variants={staggerContainer} className="py-16 md:py-24 px-4 max-w-7xl mx-auto">
        <MotionDiv variants={textReveal} className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-8 bg-cyellow" />
            <span className="text-cyellow font-black text-xs uppercase tracking-widest">
              GET IN TOUCH
            </span>
            <div className="h-px w-8 bg-cyellow" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-foreground">
            Contact & Catering Support
          </h2>
        </MotionDiv>

        {/* ── Fixed Contact Tiles ── */}
        <MotionDiv variants={textReveal} className="w-full flex justify-center mb-16">
          <Card className="max-w-5xl w-full bg-card border border-border/60 text-card-foreground rounded-3xl shadow-2xl overflow-hidden">
            <CardContent className="py-10 md:py-14 w-full">
              <MotionDiv
                variants={staggerContainer}
                className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center items-center"
              >
                {contactTiles.map((item) => (
                  <MotionDiv
                    key={item.label}
                    variants={cardHover}
                    className="w-full flex flex-col justify-center items-center gap-3 p-6 rounded-2xl bg-secondary/30 border border-border/40 hover:border-cyellow/40 hover:shadow-pizza transition-all duration-300 text-center"
                    whileHover="hover"
                  >
                    <div className="h-14 w-14 rounded-2xl bg-cyellow/15 border border-cyellow/30 justify-center items-center flex text-cyellow shadow-sm">
                      <item.Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-black text-lg sm:text-xl uppercase tracking-wide text-foreground mb-1">
                        {item.label}
                      </h3>
                      <p className="text-sm font-medium text-muted-foreground">{item.detail}</p>
                    </div>
                  </MotionDiv>
                ))}
              </MotionDiv>
            </CardContent>
          </Card>
        </MotionDiv>

        {/* ── Interactive Message & Catering Form ── */}
        <div className="max-w-4xl mx-auto">
          <Card className="w-full bg-card border border-border/60 rounded-3xl shadow-2xl overflow-hidden p-8 sm:p-12 relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cyellow/5 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center mb-10 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyellow/10 border border-cyellow/30 text-cyellow text-xs font-black uppercase tracking-wider mb-3">
                <UtensilsCrossed className="w-3.5 h-3.5" /> Direct Inquiry & Catering
              </div>
              <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-foreground">
                Send Us a Message
              </h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                Planning a pizza & kebab catering event, have a dietary question, or need group booking assistance? Write to us below.
              </p>
            </div>

            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Your Full Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      required
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Email Address <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="e.g. john@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="e.g. (555) 019-2834"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-xs font-bold uppercase tracking-wider text-foreground">
                      Inquiry Type
                    </Label>
                    <select
                      id="subject"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full h-12 px-3 bg-background/80 border border-border/60 rounded-xl text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-cyellow/50 focus:border-cyellow"
                    >
                      <option value="general">General Question</option>
                      <option value="catering">Pizza & Kebab Catering</option>
                      <option value="party">Party / Group Reservation</option>
                      <option value="delivery">Delivery Support</option>
                      <option value="feedback">Feedback & Compliments</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-xs font-bold uppercase tracking-wider text-foreground">
                    Your Message <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    required
                    rows={5}
                    placeholder="Tell us about your event, question, or order details..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow resize-none"
                  />
                </div>

                <div className="flex justify-center pt-2">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-12 px-10 rounded-full bg-cyellow hover:bg-cyellow/90 text-cblack font-black uppercase tracking-wider text-sm shadow-pizza transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  >
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-cblack/30 border-t-cblack rounded-full animate-spin" />
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send Message <Send className="w-4 h-4" />
                      </span>
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-10 space-y-4 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-cyellow/15 border border-cyellow/30 flex items-center justify-center text-cyellow">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-2xl font-black uppercase tracking-tight text-foreground">
                  Message Sent Successfully!
                </h4>
                <p className="text-sm text-muted-foreground max-w-md">
                  Thank you, <strong>{formData.name}</strong>. Our team will review your inquiry and get in touch with you shortly.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: "", email: "", phone: "", subject: "general", message: "" });
                  }}
                  variant="outline"
                  className="mt-4 rounded-full border-border/80 hover:border-cyellow text-xs uppercase font-black"
                >
                  Send Another Inquiry
                </Button>
              </div>
            )}
          </Card>
        </div>
      </MotionSection>
    </MotionDiv>
  );
}
