"use server";

import dayjs from "dayjs";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { appointmentsTable, doctorsTable } from "@/db/schema";
import { generateTimeSlots } from "@/helpers/time";
import { protectedWithClinicActionClient } from "@/lib/next-safe-action";

export const getAvailableTimes = protectedWithClinicActionClient
  .schema(
    z.object({
      doctorId: z.string(),
      date: z.string().date(), // YYYY-MM-DD
    }),
  )
  .action(async ({ parsedInput }) => {
    const doctor = await db.query.doctorsTable.findFirst({
      where: eq(doctorsTable.id, parsedInput.doctorId),
    });
    if (!doctor) {
      throw new Error("Médico não encontrado");
    }

    // Verificar se médico atende nesse dia da semana
    const selectedDayOfWeek = dayjs(parsedInput.date).day();
    const doctorIsAvailable =
      selectedDayOfWeek >= doctor.availableFromWeekDay &&
      selectedDayOfWeek <= doctor.availableToWeekDay;
    if (!doctorIsAvailable) return [];

    // Buscar agendamentos do médico na data selecionada
    const appointments = await db.query.appointmentsTable.findMany({
      where: eq(appointmentsTable.doctorId, parsedInput.doctorId),
    });

    // Extrair horários (HH:mm:ss) apenas do dia selecionado
    const appointmentsOnSelectedDate = appointments
      .filter((appointment) =>
        dayjs(appointment.date).isSame(parsedInput.date, "day")
      )
      .map((appointment) => dayjs(appointment.date).format("HH:mm:ss"));

    // Gerar todos os time slots possíveis
    const timeSlots = generateTimeSlots();

    // Criar objetos de hora do médico (hora fixa, sem UTC/local)
    const [fromHour, fromMinute] = doctor.availableFromTime
      .split(":")
      .map(Number);
    const [toHour, toMinute] = doctor.availableToTime.split(":").map(Number);

    const doctorAvailableFrom = dayjs()
      .set("hour", fromHour)
      .set("minute", fromMinute)
      .set("second", 0);

    const doctorAvailableTo = dayjs()
      .set("hour", toHour)
      .set("minute", toMinute)
      .set("second", 0);

    // Filtrar slots dentro do horário do médico
    const doctorTimeSlots = timeSlots.filter((time) => {
      const [hour, minute] = time.split(":").map(Number);
      const slotTime = dayjs().set("hour", hour).set("minute", minute).set("second", 0);

      return (
        slotTime.format("HH:mm:ss") >= doctorAvailableFrom.format("HH:mm:ss") &&
        slotTime.format("HH:mm:ss") <= doctorAvailableTo.format("HH:mm:ss")
      );
    });

    // Marcar se está disponível ou já agendado
    return doctorTimeSlots.map((time) => ({
      value: time,
      available: !appointmentsOnSelectedDate.includes(time),
      label: time.substring(0, 5),
    }));
  });
