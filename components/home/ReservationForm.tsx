"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { vectorline } from "@/public";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Checkbox } from "../ui/checkbox";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

import TimePicker from "@/components/ui/time-picker";
import { format } from "date-fns";
import { toast } from "sonner";
import { createReservation } from "@/lib/api/reservation";
import {
  getReservationDepositSettings,
  type ReservationDepositRule,
} from "@/lib/api/reservation-deposit-settings";
import { CalendarDays, Clock, Users, CheckCircle2 } from "lucide-react";

export default function ReservationForm() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [guests, setGuests] = useState<number>(0);
  const [date, setDate] = useState<Date | undefined>();
  const [startTime, setStartTime] = useState<Date | undefined>();
  const [endTime, setEndTime] = useState<Date | undefined>();
  const [notes, setNotes] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [terms, setTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [depositEnabled, setDepositEnabled] = useState(false);
  const [depositRules, setDepositRules] = useState<ReservationDepositRule[]>([]);
  const [depositLoading, setDepositLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [successEmail, setSuccessEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    (async () => {
      setDepositLoading(true);
      try {
        const res = await getReservationDepositSettings();
        if (!mounted) return;

        const enabled =
          !!res?.data?.reservation_deposit_setting?.is_deposit_enabled;
        const rules = (res?.data?.reservation_deposit_rules || []).filter(
          (rule) => rule?.status,
        );

        setDepositEnabled(enabled);
        setDepositRules(rules);
      } catch (_) {
        if (!mounted) return;
        setDepositEnabled(false);
        setDepositRules([]);
      } finally {
        if (!mounted) return;
        setDepositLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const requiredDeposit = useMemo(() => {
    if (!depositEnabled) return null;
    if (!guests || guests <= 0) return null;
    if (!depositRules?.length) return null;

    const sorted = [...depositRules]
      .filter((r) => typeof r?.min_guest_count === "number")
      .sort((a, b) => a.min_guest_count - b.min_guest_count);

    let matchedRule: ReservationDepositRule | null = null;
    for (const rule of sorted) {
      if (guests >= rule.min_guest_count) {
        matchedRule = rule;
      }
    }

    if (!matchedRule) return null;

    const amount = Number(matchedRule.deposit_amount);
    if (Number.isNaN(amount) || amount <= 0) return null;
    return amount;
  }, [depositEnabled, depositRules, guests]);

  const shouldShowAdvanceAmount = useMemo(() => {
    return !!depositEnabled && !depositLoading && requiredDeposit !== null;
  }, [depositEnabled, depositLoading, requiredDeposit]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // Validate fullName
    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    // Validate phone (11 digits)
    const phoneRegex = /^\d{11}$/;
    if (!phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!phoneRegex.test(phone.trim())) {
      newErrors.phone = "Phone number must be exactly 11 digits";
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    // Validate date
    if (!date) {
      newErrors.date = "Date is required";
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.date = "Please select today or a future date";
      }
    }

    // Validate startTime
    if (!startTime) {
      newErrors.startTime = "Start time is required";
    }

    // Validate endTime if startTime exists
    if (startTime && endTime && endTime <= startTime) {
      newErrors.endTime = "End time must be after start time";
    }

    // Validate guests
    if (guests <= 0) {
      newErrors.guests = "At least 1 guest is required";
    }

    // Validate advance amount if deposit is enabled and user entered amount
    if (shouldShowAdvanceAmount && advanceAmount.trim()) {
      const advanceNum = Number(advanceAmount.trim());
      if (Number.isNaN(advanceNum)) {
        newErrors.advance = "Please enter a valid number";
      } else if (advanceNum < (requiredDeposit || 0)) {
        newErrors.advance = `Minimum advance amount is £${requiredDeposit?.toFixed(2) || "0.00"}`;
      }
    }

    // Validate terms with Zod
    const termsValidation = z
      .boolean()
      .refine(
        (val) => val === true,
        "You must agree to the terms and conditions",
      )
      .safeParse(terms);

    if (!termsValidation.success) {
      newErrors.terms = termsValidation.error.issues[0].message;
    }

    // If there are errors, set them and return
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const reservationDate = format(date!, "yyyy-MM-dd");
      const startTimeValue = format(startTime!, "HH:mm");
      const endTimeValue = endTime ? format(endTime, "HH:mm") : null;
      const payload = {
        customer_name: fullName.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim(),
        reservation_date: reservationDate,
        start_time: startTimeValue,
        end_time: endTimeValue,
        guest: guests,
        advance: shouldShowAdvanceAmount && advanceAmount.trim() ? Number(advanceAmount.trim()) : null,
        note: notes.trim() || null,
      };
      console.log("Submitting reservation with payload:", payload);
      await createReservation(payload);
      setSuccessEmail(email.trim());
      setIsSuccessDialogOpen(true);

      setFullName("");
      setPhone("");
      setEmail("");
      setGuests(0);
      setDate(undefined);
      setStartTime(undefined);
      setEndTime(undefined);
      setNotes("");
      setAdvanceAmount("");
      setTerms(false);
    } catch (error: any) {
      setIsLoading(false);
      console.error("Submission error:", error);
      toast.error(error?.message || "Failed to submit reservation");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      id="reservation"
      className="w-full py-20 px-4 md:px-8 flex flex-col items-center bg-background food-pattern-bg"
    >
      {/* Header Section */}
      <div className="text-center mb-14 max-w-4xl mx-auto">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-px w-8 bg-cyellow" />
          <span className="text-cyellow font-black text-xs uppercase tracking-widest">
            TABLE RESERVATION
          </span>
          <div className="h-px w-8 bg-cyellow" />
        </div>
        <h1 className="text-3xl md:text-4xl lg:text-[40px] font-black uppercase leading-tight tracking-tight">
          Reserve a Table & enjoy fresh food with{" "}
          <br className="hidden md:block" />
          <span className="relative inline-block mt-2">
            your{" "}
            <span className="text-cyellow relative">
              Family or Friends
              <Image
                src={vectorline}
                alt="Decorative Vector"
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-50 h-3"
              />
            </span>
          </span>
        </h1>
      </div>

      {/* Form Card */}
      <div className="w-full max-w-5xl rounded-3xl bg-card border border-border/60 shadow-2xl p-8 md:p-14 relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyellow/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyellow/5 rounded-full blur-3xl pointer-events-none" />

        <h2 className="text-xl font-black uppercase tracking-wider text-center mb-10 text-foreground">
          Book Your Table
        </h2>

        <form className="space-y-6 relative z-10" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-6 gap-6">
            {/* Row 1 */}
            <div className="lg:col-span-2 space-y-2">
              <Label htmlFor="fullname" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Full Name<span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullname"
                placeholder="Enter full name"
                className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                  errors.fullName ? "border-destructive" : ""
                }`}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors({ ...errors, fullName: "" });
                }}
                required
              />
              {errors.fullName && (
                <p className="text-xs font-semibold text-destructive">{errors.fullName}</p>
              )}
            </div>

            <div className="lg:col-span-2 space-y-2">
              <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Phone Number<span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                placeholder="Enter phone Number"
                className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                  errors.phone ? "border-destructive" : ""
                }`}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors({ ...errors, phone: "" });
                }}
                required
              />
              {errors.phone && (
                <p className="text-xs font-semibold text-destructive">{errors.phone}</p>
              )}
            </div>

            <div className="lg:col-span-2 space-y-2">
              <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Email Address<span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                placeholder="Enter email address"
                className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                  errors.email ? "border-destructive" : ""
                }`}
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                required
              />
              {errors.email && (
                <p className="text-xs font-semibold text-destructive">{errors.email}</p>
              )}
            </div>

            {/* Row 2 */}
            <div className="lg:col-span-2 space-y-2 relative">
              <Label htmlFor="date" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Date<span className="text-destructive">*</span>
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full justify-start text-left font-normal h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                      errors.date ? "border-destructive" : ""
                    }`}
                  >
                    <CalendarDays className="w-4 h-4 mr-2 text-cyellow" />
                    {date ? format(date, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0 border border-border/60 rounded-2xl shadow-xl" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={date}
                    onSelect={(newDate) => {
                      setDate(newDate);
                      if (errors.date) setErrors({ ...errors, date: "" });
                    }}
                    initialFocus
                    disabled={(date) => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      const checkDate = new Date(date);
                      checkDate.setHours(0, 0, 0, 0);
                      return checkDate < today;
                    }}
                  />
                </PopoverContent>
              </Popover>
              {errors.date && (
                <p className="text-xs font-semibold text-destructive">{errors.date}</p>
              )}
            </div>

            <div className="lg:col-span-2 space-y-2 relative">
              <Label htmlFor="start-time" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Start Time <span className="text-destructive">*</span>
              </Label>
              <TimePicker
                value={startTime}
                onChange={(newTime) => {
                  setStartTime(newTime);
                  if (errors.startTime) setErrors({ ...errors, startTime: "" });
                }}
                placeholder="Select start time"
                className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                  errors.startTime ? "border-destructive" : ""
                }`}
              />
              {errors.startTime && (
                <p className="text-xs font-semibold text-destructive">{errors.startTime}</p>
              )}
            </div>

            <div className="lg:col-span-2 space-y-2">
              <Label htmlFor="end-time" className="text-xs font-bold uppercase tracking-wider text-foreground">
                End Time
              </Label>
              <TimePicker
                value={endTime}
                onChange={(newTime) => {
                  setEndTime(newTime);
                  if (errors.endTime) setErrors({ ...errors, endTime: "" });
                }}
                placeholder="Select end time"
                className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                  errors.endTime ? "border-destructive" : ""
                }`}
              />
              {errors.endTime && (
                <p className="text-xs font-semibold text-destructive">{errors.endTime}</p>
              )}
            </div>

            {/* Row 3 */}
            <div className="lg:col-span-3 space-y-2">
              <Label htmlFor="guests" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Number of Guests<span className="text-destructive">*</span>
              </Label>
              <Input
                id="guests"
                type="number"
                placeholder="Number of Guests"
                className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all ${
                  errors.guests ? "border-destructive" : ""
                }`}
                value={guests || ""}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setGuests(Number(e.target.value));
                  if (errors.guests) setErrors({ ...errors, guests: "" });
                }}
                required
                min="1"
              />
              {errors.guests && (
                <p className="text-xs font-semibold text-destructive">{errors.guests}</p>
              )}
            </div>

            {shouldShowAdvanceAmount && requiredDeposit !== null && (
              <div className="lg:col-span-3 space-y-2">
                <Label htmlFor="advance-amount" className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Advance deposit amount
                </Label>
                <Input
                  id="advance-amount"
                  disabled={true}
                  placeholder={
                    depositLoading
                      ? "Loading minimum deposit..."
                      : `Minimum deposit for ${guests} guest${guests === 1 ? "" : "s"}: £${(requiredDeposit * guests).toFixed(2)}`
                  }
                  className={`h-12 bg-background/80 border-border/60 rounded-xl focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all text-foreground ${
                    errors.advance ? "border-destructive" : ""
                  }`}
                  value={advanceAmount}
                  onChange={(e) => {
                    const nextValue = e.target.value;
                    setAdvanceAmount(nextValue);
                    if (errors.advance) setErrors({ ...errors, advance: "" });
                  }}
                />
                {errors.advance && (
                  <p className="text-xs font-semibold text-destructive">{errors.advance}</p>
                )}
              </div>
            )}

            {/* Row 4 - Notes */}
            <div className="lg:col-span-6 space-y-2">
              <Label htmlFor="notes" className="text-xs font-bold uppercase tracking-wider text-foreground">
                Special Requests / Notes{" "}
                <span className="text-muted-foreground font-normal lowercase">
                  (Optional - e.g., high chairs, pizza crust preferences, allergies)
                </span>
              </Label>
              <Textarea
                id="notes"
                placeholder="Write any special requests or notes here..."
                className="min-h-28 bg-background/80 border-border/60 rounded-xl resize-none focus-visible:ring-1 focus-visible:ring-cyellow/50 focus-visible:border-cyellow transition-all"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2 px-1 pt-2">
            <Label className="text-xs text-muted-foreground block">
              <li> For private pizza party room bookings, please contact our team directly.</li>
            </Label>
            <Label className="text-xs text-muted-foreground block">
              <li>
                If a table deposit is required, you will be contacted immediately once your table is reserved.
              </li>
            </Label>
            <div className="flex flex-col gap-1 pt-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="terms"
                  checked={terms}
                  onCheckedChange={(checked) => {
                    setTerms(Boolean(checked));
                    if (errors.terms) setErrors({ ...errors, terms: "" });
                  }}
                  className={errors.terms ? "border-destructive" : ""}
                />
                <Label htmlFor="terms" className="text-xs font-medium text-muted-foreground">
                  I agree to the{" "}
                  <a
                    href="/terms-and-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyellow font-bold hover:underline"
                  >
                    terms and conditions
                  </a>
                  .
                </Label>
              </div>
              {errors.terms && (
                <p className="text-xs font-semibold text-destructive">{errors.terms}</p>
              )}
            </div>
          </div>

          <div className="flex justify-center pt-6">
            <Button
              type="submit"
              className="bg-cyellow hover:bg-cyellow/90 text-cblack px-12 py-3.5 rounded-full text-sm font-black uppercase tracking-widest shadow-pizza transition-all w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              disabled={isLoading}
            >
              {isLoading ? "Confirming Table..." : "Reserve My Table"}
            </Button>
          </div>
        </form>
      </div>

      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent className="sm:max-w-2xl p-10 md:p-14 flex flex-col items-center justify-center text-center rounded-3xl border border-border/60 bg-card shadow-2xl">
          <DialogHeader className="flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-cyellow/10 flex items-center justify-center text-cyellow mb-2">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <DialogTitle className="text-cyellow text-3xl md:text-5xl font-black uppercase tracking-tight">
              Table Reserved!
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-md">
              Your pizza table reservation request has been successfully received. We will notify you via email at{" "}
              <span className="text-cyellow font-bold">
                {successEmail}
              </span>{" "}
              with your confirmation details.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </section>
  );
}
