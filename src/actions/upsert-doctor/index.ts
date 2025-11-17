"use server";

import dayjs from "dayjs";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { doctorsTable } from "@/db/schema";
import { protectedWithClinicActionClient } from "@/lib/next-safe-action";

import { upsertDoctorSchema } from "./schema";

export const upsertDoctor = protectedWithClinicActionClient
  .schema(upsertDoctorSchema)
  .action(async ({ parsedInput, ctx }) => {
    const availableFromTime = parsedInput.availableFromTime; // "15:30:00"
    const availableToTime = parsedInput.availableToTime; // "16:00:00"

    // Criar horários como fixos (sem UTC)
    const availableFromTimeFixed = dayjs()
      .set("hour", parseInt(availableFromTime.split(":")[0]))
      .set("minute", parseInt(availableFromTime.split(":")[1]))
      .set("second", parseInt(availableFromTime.split(":")[2]));

    const availableToTimeFixed = dayjs()
      .set("hour", parseInt(availableToTime.split(":")[0]))
      .set("minute", parseInt(availableToTime.split(":")[1]))
      .set("second", parseInt(availableToTime.split(":")[2]));

    await db
      .insert(doctorsTable)
      .values({
        ...parsedInput,
        id: parsedInput.id,
        clinicId: ctx.user.clinic.id,
        availableFromTime: availableFromTimeFixed.format("HH:mm:ss"),
        availableToTime: availableToTimeFixed.format("HH:mm:ss"),
      })
      .onConflictDoUpdate({
        target: [doctorsTable.id],
        set: {
          ...parsedInput,
          availableFromTime: availableFromTimeFixed.format("HH:mm:ss"),
          availableToTime: availableToTimeFixed.format("HH:mm:ss"),
        },
      });

    revalidatePath("/doctors");
  });
