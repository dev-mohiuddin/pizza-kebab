"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { vectorline } from "@/public";
import Image from "next/image";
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
import { Calendar as CalendarIcon } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { toast } from "sonner";
import { createReservation } from "@/lib/api/reservation";
import {
  getReservationDepositSettings,
  type ReservationDepositRule,
} from "@/lib/api/reservation-deposit-settings";
import { formatCurrency } from "@/lib/utils";

// 24-Hour Time Periods covering the whole day
const timePeriods = {
  Morning: [
    { label: "06:00 am", value: "06:00" },
    { label: "06:30 am", value: "06:30" },
    { label: "07:00 am", value: "07:00" },
    { label: "07:30 am", value: "07:30" },
    { label: "08:00 am", value: "08:00" },
    { label: "08:30 am", value: "08:30" },
    { label: "09:00 am", value: "09:00" },
    { label: "09:30 am", value: "09:30" },
    { label: "10:00 am", value: "10:00" },
    { label: "10:30 am", value: "10:30" },
    { label: "11:00 am", value: "11:00" },
    { label: "11:30 am", value: "11:30" },
  ],
  Afternoon: [
    { label: "12:00 pm", value: "12:00" },
    { label: "12:30 pm", value: "12:30" },
    { label: "01:00 pm", value: "13:00" },
    { label: "01:30 pm", value: "13:30" },
    { label: "02:00 pm", value: "14:00" },
    { label: "02:30 pm", value: "14:30" },
    { label: "03:00 pm", value: "15:00" },
    { label: "03:30 pm", value: "15:30" },
    { label: "04:00 pm", value: "16:00" },
    { label: "04:30 pm", value: "16:30" },
  ],
  Evening: [
    { label: "05:00 pm", value: "17:00" },
    { label: "05:30 pm", value: "17:30" },
    { label: "06:00 pm", value: "18:00" },
    { label: "06:30 pm", value: "18:30" },
    { label: "07:00 pm", value: "19:00" },
    { label: "07:30 pm", value: "19:30" },
    { label: "08:00 pm", value: "20:00" },
    { label: "08:30 pm", value: "20:30" },
    { label: "09:00 pm", value: "21:00" },
    { label: "09:30 pm", value: "21:30" },
  ],
  Night: [
    { label: "10:00 pm", value: "22:00" },
    { label: "10:30 pm", value: "22:30" },
    { label: "11:00 pm", value: "23:00" },
    { label: "11:30 pm", value: "23:30" },
    { label: "12:00 am", value: "00:00" },
    { label: "12:30 am", value: "00:30" },
    { label: "01:00 am", value: "01:00" },
    { label: "01:30 am", value: "01:30" },
    { label: "02:00 am", value: "02:00" },
    { label: "02:30 am", value: "02:30" },
    { label: "03:00 am", value: "03:00" },
    { label: "03:30 am", value: "03:30" },
    { label: "04:00 am", value: "04:00" },
    { label: "04:30 am", value: "04:30" },
    { label: "05:00 am", value: "05:00" },
    { label: "05:30 am", value: "05:30" },
  ],
};

type PeriodKey = "Morning" | "Afternoon" | "Evening" | "Night";

export default function ReservationForm() {
  const settings = useSelector((state: any) => state.allSettings.config);
  const hasReservation = settings?.has_reservation === true;

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [guests, setGuests] = useState<number>(2);
  const [isCustomGuests, setIsCustomGuests] = useState(false);
  const [date, setDate] = useState<Date>(new Date());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("19:30");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("Evening");
  const [endTime, setEndTime] = useState<Date | undefined>();
  const [specialRequests, setSpecialRequests] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [terms, setTerms] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [depositEnabled, setDepositEnabled] = useState(false);
  const [depositRules, setDepositRules] = useState<ReservationDepositRule[]>([]);
  const [depositLoading, setDepositLoading] = useState(false);
  const [defaultDurationLabel, setDefaultDurationLabel] = useState("2-hour");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [successEmail, setSuccessEmail] = useState("");

  // Quick 7 days starting from today
  const upcomingDates = useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      list.push({
        date: d,
        dayShort: format(d, "EEE"),
        subLabel: i === 0 ? "Today" : format(d, "d MMM"),
      });
    }
    return list;
  }, []);

  const isSelectedDateInUpcoming = useMemo(() => {
    return upcomingDates.some((item) => isSameDay(item.date, date));
  }, [upcomingDates, date]);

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

        const durationLabel = res?.data?.reservation_default_duration?.label;
        if (durationLabel) {
          setDefaultDurationLabel(durationLabel);
        }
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

    // Validate start time
    if (!selectedTimeSlot) {
      newErrors.startTime = "Start time is required";
    }

    // Validate endTime if provided
    if (selectedTimeSlot && endTime) {
      const endStr = format(endTime, "HH:mm");
      if (endStr <= selectedTimeSlot) {
        newErrors.endTime = "End time must be after start time";
      }
    }

    // Validate guests
    if (!guests || guests <= 0) {
      newErrors.guests = "At least 1 guest is required";
    }

    // Validate advance amount if required
    if (shouldShowAdvanceAmount && advanceAmount.trim()) {
      const advanceNum = Number(advanceAmount.trim());
      if (Number.isNaN(advanceNum)) {
        newErrors.advance = "Please enter a valid number";
      } else if (advanceNum < (requiredDeposit || 0)) {
        newErrors.advance = `Minimum advance amount is ${formatCurrency(requiredDeposit || 0)}`;
      }
    }

    // Validate terms
    const termsValidation = z
      .boolean()
      .refine((val) => val === true, "You must agree to the terms and conditions")
      .safeParse(terms);

    if (!termsValidation.success) {
      newErrors.terms = termsValidation.error.issues[0].message;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const reservationDate = format(date, "yyyy-MM-dd");
      const startTimeValue = selectedTimeSlot;
      const endTimeValue = endTime ? format(endTime, "HH:mm") : null;

      const payload = {
        customer_name: fullName.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim(),
        reservation_date: reservationDate,
        start_time: startTimeValue,
        end_time: endTimeValue,
        guest: guests,
        advance:
          shouldShowAdvanceAmount && advanceAmount.trim()
            ? Number(advanceAmount.trim())
            : null,
        note: specialRequests.trim() || null,
      };

      console.log("Submitting reservation with payload:", payload);
      await createReservation(payload);
      setSuccessEmail(email.trim());
      setIsSuccessDialogOpen(true);

      // Reset fields
      setFullName("");
      setPhone("");
      setEmail("");
      setSpecialRequests("");
      setAdvanceAmount("");
      setEndTime(undefined);
      setTerms(false);
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(error?.message || "Failed to submit reservation");
    } finally {
      setIsLoading(false);
    }
  };

  const activeTimeSlots = timePeriods[selectedPeriod] || timePeriods.Evening;

  if (!hasReservation) {
    return null;
  }

  return (
    <section
      id="reservation"
      className="w-full py-16 px-4 md:px-8 flex flex-col items-center bg-gray-50/50 dark:bg-transparent"
    >
      {/* Header Section */}
      <div className="text-center mb-10 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl lg:text-[40px] font-bold leading-tight">
          Reserve your Table & enjoy meal with{" "}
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

      {/* Main Reservation Card */}
      <div className="w-full max-w-5xl bg-white dark:bg-[#1A1F24] rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-white/10 p-6 sm:p-8 md:p-10">
        <h2 className="text-xl sm:text-2xl font-semibold text-center mb-8 text-foreground">
          Table Booking
        </h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Row 1: Contact Details (Original Inputs Maintained) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullname" className="text-sm font-medium">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="fullname"
                placeholder="Enter full name"
                className={`h-11 border rounded-lg focus-visible:ring-1 dark:bg-cblack! ${errors.fullName ? "border-red-500" : ""
                  }`}
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors({ ...errors, fullName: "" });
                }}
                required
              />
              {errors.fullName && (
                <p className="text-xs text-red-500">{errors.fullName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium">
                Phone Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phone"
                placeholder="Enter phone number"
                className={`h-11 border rounded-lg focus-visible:ring-1 dark:bg-cblack! ${errors.phone ? "border-red-500" : ""
                  }`}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors({ ...errors, phone: "" });
                }}
                required
              />
              {errors.phone && (
                <p className="text-xs text-red-500">{errors.phone}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter email address"
                className={`h-11 border rounded-lg focus-visible:ring-1 dark:bg-cblack! ${errors.email ? "border-red-500" : ""
                  }`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                required
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email}</p>
              )}
            </div>
          </div>

          {/* Row 2: Choose a Date & Number of Guests (Styled matching Reference Image) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-border/40">
            {/* Choose a Date */}
            <div>
              <Label className="text-base font-bold text-foreground block mb-3">
                Choose a Date <span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-wrap gap-2.5">
                {upcomingDates.map((item, idx) => {
                  const isSelected = isSameDay(item.date, date);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDate(item.date)}
                      className={`flex flex-col items-center justify-center min-w-[70px] sm:min-w-[80px] py-2.5 px-3 rounded-xl transition-all cursor-pointer ${isSelected
                        ? "border-2 border-gray-700 dark:border-white bg-gray-100 dark:bg-white/15 text-foreground shadow-xs font-semibold"
                        : "border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-muted-foreground"
                        }`}
                    >
                      <span className="text-xs font-semibold text-foreground/80">
                        {item.dayShort}
                      </span>
                      <span className="text-xs mt-0.5 text-foreground/90">
                        {item.subLabel}
                      </span>
                    </button>
                  );
                })}

                {/* Later 📅 Button */}
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={`flex items-center justify-center gap-1.5 min-w-[80px] py-2.5 px-3 rounded-xl transition-all cursor-pointer ${!isSelectedDateInUpcoming
                        ? "border-2 border-gray-700 dark:border-white bg-gray-100 dark:bg-white/15 text-foreground font-semibold shadow-xs"
                        : "border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-muted-foreground"
                        }`}
                    >
                      <span className="text-xs font-medium">
                        {!isSelectedDateInUpcoming ? format(date, "d MMM") : "Later"}
                      </span>
                      <CalendarIcon className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={date}
                      onSelect={(newDate) => {
                        if (newDate) {
                          setDate(newDate);
                          if (errors.date) setErrors((prev) => ({ ...prev, date: "" }));
                        }
                      }}
                      initialFocus
                      disabled={(d) => {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const checkDate = new Date(d);
                        checkDate.setHours(0, 0, 0, 0);
                        return checkDate < today;
                      }}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              {errors.date && (
                <p className="text-xs text-red-500 mt-2">{errors.date}</p>
              )}
            </div>

            {/* Number of Guests */}
            <div>
              <Label className="text-base font-bold text-foreground block mb-3">
                Number of Guest <span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                  const isSelected = guests === num && !isCustomGuests;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setGuests(num);
                        setIsCustomGuests(false);
                        if (errors.guests) setErrors((prev) => ({ ...prev, guests: "" }));
                      }}
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${isSelected
                        ? "border-2 border-gray-700 dark:border-white bg-gray-100 dark:bg-white/15 text-foreground shadow-xs"
                        : "border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-muted-foreground"
                        }`}
                    >
                      {num}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsCustomGuests(true)}
                  className={`h-10 sm:h-11 px-3.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${isCustomGuests
                    ? "border-2 border-gray-700 dark:border-white bg-gray-100 dark:bg-white/15 text-foreground shadow-xs"
                    : "border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-muted-foreground"
                    }`}
                >
                  Custom
                </button>
              </div>

              {isCustomGuests && (
                <div className="mt-3 flex items-center gap-2 max-w-[200px]">
                  <Input
                    type="number"
                    min="1"
                    placeholder="Enter guests"
                    value={guests || ""}
                    onChange={(e) => {
                      setGuests(Number(e.target.value));
                      if (errors.guests) setErrors((prev) => ({ ...prev, guests: "" }));
                    }}
                    className="h-10 text-sm rounded-lg"
                    autoFocus
                  />
                  <span className="text-xs text-muted-foreground">Guest</span>
                </div>
              )}
              {errors.guests && (
                <p className="text-xs text-red-500 mt-2">{errors.guests}</p>
              )}
            </div>
          </div>

          {/* Row 3: Choose a Time (24-Hour Periods Covering Whole Day) & End Time */}
          <div className="pt-4 border-t border-border/40 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Label className="text-base font-bold text-foreground">
                  Choose a Time <span className="text-red-500">*</span>
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Select your arrival time across any 24-hour period.
                </p>
              </div>

              {/* 24-Hour Period Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200/80 dark:border-white/10 text-xs self-start sm:self-auto">
                {(["Morning", "Afternoon", "Evening", "Night"] as PeriodKey[]).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${selectedPeriod === period
                      ? "bg-white dark:bg-white/20 text-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slot Grid (5 columns per row, matching reference image) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {activeTimeSlots.map((slot) => {
                const isSelected = selectedTimeSlot === slot.value;
                return (
                  <button
                    key={slot.value}
                    type="button"
                    onClick={() => {
                      setSelectedTimeSlot(slot.value);
                      if (errors.startTime) setErrors((prev) => ({ ...prev, startTime: "" }));
                    }}
                    className={`py-2.5 px-2 text-center rounded-xl text-xs sm:text-xs transition-all cursor-pointer ${isSelected
                      ? "border-2 border-gray-700 dark:border-white bg-gray-100 dark:bg-white/15 text-foreground font-bold shadow-xs"
                      : "border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-gray-50 dark:hover:bg-white/10 text-foreground/80 font-medium"
                      }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
            {errors.startTime && (
              <p className="text-xs text-red-500 mt-1">{errors.startTime}</p>
            )}

            {/* End Time Selector (Original Field Preserved) */}
            <div className="pt-2 flex flex-col gap-1.5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <Label htmlFor="end-time" className="text-xs font-semibold text-muted-foreground shrink-0">
                  End Time (Optional):
                </Label>
                <div className="w-full sm:w-56">
                  <TimePicker
                    value={endTime}
                    onChange={(newTime) => {
                      setEndTime(newTime);
                      if (errors.endTime) setErrors((prev) => ({ ...prev, endTime: "" }));
                    }}
                    placeholder="Select end time"
                    minHour={0}
                    maxHour={23}
                    className="h-10 text-xs rounded-lg"
                  />
                </div>
                <span className="text-xs text-muted-foreground/80">
                  (Leave blank for standard {defaultDurationLabel} dining reservation)
                </span>
              </div>
              {errors.endTime && (
                <p className="text-xs text-red-500">{errors.endTime}</p>
              )}
            </div>
          </div>

          {/* Row 4: Special Requests & Advance Deposit */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-border/40">
            {/* Special Requests (Image Placeholder exact match) */}
            <div className="space-y-2 w-full">
              <Label htmlFor="specialRequests" className="text-base font-bold text-foreground">
                Special Request/Comment/Instruction
              </Label>
              <Textarea
                id="specialRequests"
                placeholder="e.g. allergies, seating, celebrations"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full min-h-[100px] rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 p-3.5 text-sm resize-none focus-visible:ring-1 focus-visible:ring-gray-400 placeholder:text-muted-foreground/60"
              />
            </div>

            {/* Advance Amount (if deposit enabled) */}
            {shouldShowAdvanceAmount && requiredDeposit !== null && (
              <div className="space-y-2 flex flex-col justify-end">
                <Label htmlFor="advance-amount" className="text-sm font-medium">
                  Advance amount
                </Label>
                <Input
                  id="advance-amount"
                  disabled={true}
                  placeholder={
                    depositLoading
                      ? "Loading minimum deposit..."
                      : `Minimum deposit for ${guests} guest${guests === 1 ? "" : "s"}: ${formatCurrency(requiredDeposit * guests)}`
                  }
                  className="h-11 border rounded-lg dark:bg-cblack!"
                  value={advanceAmount}
                  onChange={(e) => {
                    setAdvanceAmount(e.target.value);
                    if (errors.advance) setErrors((prev) => ({ ...prev, advance: "" }));
                  }}
                />
                {errors.advance && (
                  <p className="text-xs text-red-500">{errors.advance}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Deposit is required per our current policy.
                </p>
              </div>
            )}
          </div>

          {/* Row 5: Bullet Notices & Terms Agreement */}
          <div className="space-y-3 pt-2">
            <ul className="text-xs sm:text-sm text-muted-foreground list-disc pl-5 space-y-1">
              <li>For a room booking, please contact us.</li>
              <li>
                If you are required to pay a deposit, you will be contacted once the reservation is confirmed.
              </li>
            </ul>

            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="terms"
                checked={terms}
                onCheckedChange={(checked) => {
                  setTerms(Boolean(checked));
                  if (errors.terms) setErrors({ ...errors, terms: "" });
                }}
                className={errors.terms ? "border-red-500" : ""}
              />
              <Label htmlFor="terms" className="text-xs sm:text-sm font-medium cursor-pointer">
                I agree to the{" "}
                <a
                  href="/terms-and-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyellow underline hover:opacity-80"
                >
                  terms and conditions
                </a>
                .
              </Label>
            </div>
            {errors.terms && (
              <p className="text-xs text-red-500">{errors.terms}</p>
            )}
          </div>

          {/* Submit / Proceed Button */}
          <div className="flex justify-start pt-2">
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-64 h-12 bg-cyellow hover:bg-cyellow/90 text-white rounded-xl font-bold text-sm tracking-wider uppercase transition-all shadow-md active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Submitting..." : "PROCEED"}
            </Button>
          </div>
        </form>
      </div>

      {/* Success Dialog */}
      <Dialog open={isSuccessDialogOpen} onOpenChange={setIsSuccessDialogOpen}>
        <DialogContent className="sm:max-w-2xl p-10 md:p-16 flex flex-col items-center justify-center text-center rounded-2xl">
          <DialogHeader className="flex flex-col items-center text-center gap-4">
            <DialogTitle className="text-cyellow text-3xl sm:text-5xl font-bold">
              Successful
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-lg">
              Your request has been successfully received. You will be notified
              via email{" "}
              <span className="text-cyellow font-semibold">
                {successEmail}
              </span>{" "}
              whether the reservation is accepted or declined.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </section>
  );
}
