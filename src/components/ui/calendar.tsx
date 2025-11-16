"use client"

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={true}
      className={cn("p-3", className)}
      classNames={{
        month: "flex flex-col gap-2",

        caption: "flex justify-between items-center mb-2",
        caption_label: "text-sm font-medium",

        nav: "flex gap-1",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "size-7 p-0 bg-transparent"
        ),
        nav_button_previous: "absolute left-2",
        nav_button_next: "absolute right-2",

        table: "w-full border-collapse",

        // ✔️ AQUI É O CABEÇALHO CORRETO (equivalente ao rdp-weekdays)
        head_row: "flex justify-between",
        head_cell:
          "w-8 h-8 flex items-center justify-center text-xs text-muted-foreground",

        row: "flex justify-between",
        cell: "w-8 h-8 text-center",

        day: cn(
          buttonVariants({ variant: "ghost" }),
          "w-8 h-8 p-0 text-sm"
        ),
        day_selected: "bg-primary text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside: "opacity-50 text-muted-foreground",
        day_disabled: "opacity-40 text-muted-foreground",
        day_hidden: "invisible",
      }}
      {...props}
    />
  )
}

export { Calendar }

