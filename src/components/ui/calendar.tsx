"use client";

import * as React from "react";

import { DayPicker } from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Calendar({
  className,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays
      className={cn("p-3", className)}
      classNames={{
        month: "space-y-2",

        caption: "flex justify-between items-center px-2",
        caption_label: "text-sm font-medium",

        nav: "flex items-center gap-1",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "size-7 p-0 bg-transparent"
        ),

        table: "w-full border-collapse",

        head_row: "",
        head_cell:
          "text-center text-xs text-muted-foreground h-8 w-8",

        row: "",
        cell: "h-8 w-8 text-center",

        day: cn(
          buttonVariants({ variant: "ghost" }),
          "w-8 h-8 p-0 text-sm mx-auto"
        ),
        day_selected: "bg-primary text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside: "opacity-50 text-muted-foreground",
        day_disabled: "opacity-40 text-muted-foreground",
        day_hidden: "invisible",
      }}
      {...props}
    />
  );
}

export { Calendar };
