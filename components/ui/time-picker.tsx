"use client"

import * as React from "react"
import { format, set } from "date-fns"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export type TimePickerProps = {
  value?: Date | undefined
  onChange?: (date?: Date) => void
  placeholder?: string
  className?: string
  minutesStep?: number
  minHour?: number
  maxHour?: number
}

const generateTimes = (
  minutesStep: number,
  minHour: number,
  maxHour: number
): Date[] => {
  const times: Date[] = []
  for (let h = minHour; h <= maxHour; h++) {
    for (let m = 0; m < 60; m += minutesStep) {
      times.push(set(new Date(), { hours: h, minutes: m, seconds: 0, milliseconds: 0 }))
    }
  }
  return times
}

export default function TimePicker({
  value,
  onChange,
  placeholder = "Select time",
  className,
  minutesStep = 30,
  minHour = 8,
  maxHour = 22,
}: TimePickerProps) {
  const times = React.useMemo(() => generateTimes(minutesStep, minHour, maxHour), [minutesStep, minHour, maxHour])

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("w-full justify-start text-left font-normal h-11 border rounded-md focus-visible:ring-1 dark:!bg-cblack", className)}
        >
          {value ? format(value, "p") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 max-h-72 overflow-auto" align="start">
        <div className="grid grid-cols-1">
          {times.map((t) => (
            <button
              key={t.getTime()}
              type="button"
              className="text-sm px-3 py-2 text-left hover:bg-accent/20"
              onClick={() => onChange?.(t)}
            >
              {format(t, "p")}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
