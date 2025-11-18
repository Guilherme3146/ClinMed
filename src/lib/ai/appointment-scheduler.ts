import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/db";
import { appointmentsTable, doctorsTable } from "@/db/schema";
import { eq, and, gte, lte, between } from "drizzle-orm";

// Inicializa o Gemini
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

interface AppointmentRequest {
  clinicId: string;
  doctorId: string;
  patientId: string;
  preferredDate?: Date; // Data preferida (opcional)
  preferredTimeSlot?: "morning" | "afternoon" | "evening"; // Turno preferido
}

interface TimeSlot {
  start: Date;
  end: Date;
  isAvailable: boolean;
  score: number; // Pontuação de qualidade do horário
}

export class AppointmentSchedulerAI {
  /**
   * Busca os horários disponíveis do médico
   */
  private async getDoctorAvailability(doctorId: string) {
    const doctor = await db.query.doctorsTable.findFirst({
      where: eq(doctorsTable.id, doctorId),
    });

    if (!doctor) {
      throw new Error("Médico não encontrado");
    }

    return doctor;
  }

  /**
   * Busca agendamentos existentes do médico em um período
   */
  private async getExistingAppointments(
    doctorId: string,
    startDate: Date,
    endDate: Date
  ) {
    return await db.query.appointmentsTable.findMany({
      where: and(
        eq(appointmentsTable.doctorId, doctorId),
        gte(appointmentsTable.date, startDate),
        lte(appointmentsTable.date, endDate)
      ),
    });
  }

  /**
   * Gera slots de tempo disponíveis
   */
  private generateTimeSlots(
    doctor: any,
    targetDate: Date,
    existingAppointments: any[]
  ): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const dayOfWeek = targetDate.getDay();

    // Verifica se o dia está no range de disponibilidade do médico
    if (
      dayOfWeek < doctor.availableFromWeekDay ||
      dayOfWeek > doctor.availableToWeekDay
    ) {
      return slots;
    }

    // Parse dos horários de disponibilidade
    const [fromHour, fromMinute] = doctor.availableFromTime.split(":").map(Number);
    const [toHour, toMinute] = doctor.availableToTime.split(":").map(Number);

    // Gera slots de 30 minutos
    const currentSlot = new Date(targetDate);
    currentSlot.setHours(fromHour, fromMinute, 0, 0);

    const endTime = new Date(targetDate);
    endTime.setHours(toHour, toMinute, 0, 0);

    while (currentSlot < endTime) {
      const slotEnd = new Date(currentSlot);
      slotEnd.setMinutes(slotEnd.getMinutes() + 30);

      // Verifica se há conflito com agendamentos existentes
      const hasConflict = existingAppointments.some((apt) => {
        const aptDate = new Date(apt.date);
        return (
          (currentSlot >= aptDate &&
            currentSlot < new Date(aptDate.getTime() + 30 * 60000)) ||
          (slotEnd > aptDate &&
            slotEnd <= new Date(aptDate.getTime() + 30 * 60000))
        );
      });

      slots.push({
        start: new Date(currentSlot),
        end: new Date(slotEnd),
        isAvailable: !hasConflict,
        score: this.calculateSlotScore(currentSlot),
      });

      currentSlot.setMinutes(currentSlot.getMinutes() + 30);
    }

    return slots;
  }

  /**
   * Calcula pontuação do horário (horários mais convenientes têm pontuação maior)
   */
  private calculateSlotScore(time: Date): number {
    const hour = time.getHours();
    
    // Horários mais populares têm pontuação maior
    if (hour >= 9 && hour < 12) return 100; // Manhã
    if (hour >= 14 && hour < 17) return 90; // Tarde
    if (hour >= 8 && hour < 9) return 80; // Início manhã
    if (hour >= 17 && hour < 18) return 70; // Final tarde
    return 50; // Outros horários
  }

  /**
   * Usa a IA para sugerir o melhor horário
   */
  async suggestBestAppointment(
    request: AppointmentRequest
  ): Promise<{
    suggestedSlots: TimeSlot[];
    aiAnalysis: string;
    bestSlot: TimeSlot;
  }> {
    // 1. Busca informações do médico
    const doctor = await this.getDoctorAvailability(request.doctorId);

    // 2. Define período de busca (próximos 14 dias)
    const startDate = request.preferredDate || new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 14);

    // 3. Busca agendamentos existentes
    const existingAppointments = await this.getExistingAppointments(
      request.doctorId,
      startDate,
      endDate
    );

    // 4. Gera slots disponíveis para cada dia
    const allSlots: TimeSlot[] = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const daySlots = this.generateTimeSlots(
        doctor,
        new Date(d),
        existingAppointments
      );
      allSlots.push(...daySlots);
    }

    // 5. Filtra apenas slots disponíveis
    const availableSlots = allSlots
      .filter((slot) => slot.isAvailable)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Top 10 melhores horários

    if (availableSlots.length === 0) {
      throw new Error("Não há horários disponíveis no período solicitado");
    }

    // 6. Prepara contexto para a IA
    const context = `
Você é um assistente de agendamento de consultas médicas.

**Informações do Médico:**
- Nome: ${doctor.name}
- Especialidade: ${doctor.specialty}
- Disponibilidade: ${this.getDayName(doctor.availableFromWeekDay)} a ${this.getDayName(doctor.availableToWeekDay)}, ${doctor.availableFromTime} às ${doctor.availableToTime}
- Valor da consulta: R$ ${(doctor.appointmentPriceInCents / 100).toFixed(2)}

**Preferências do Paciente:**
${request.preferredDate ? `- Data preferida: ${request.preferredDate.toLocaleDateString('pt-BR')}` : '- Data: Flexível'}
${request.preferredTimeSlot ? `- Turno preferido: ${this.getTimeSlotLabel(request.preferredTimeSlot)}` : ''}

**Horários Disponíveis (Top 10):**
${availableSlots.map((slot, i) => 
  `${i + 1}. ${slot.start.toLocaleDateString('pt-BR')} às ${slot.start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} (Pontuação: ${slot.score})`
).join('\n')}

**Sua tarefa:**
Analise os horários disponíveis e sugira os 3 melhores, considerando:
1. Preferências do paciente
2. Horários mais convencionais (meio da manhã e início da tarde são preferíveis)
3. Evitar extremos (muito cedo ou muito tarde)
4. Distribuição ao longo da semana

Forneça uma análise breve e objetiva em português, explicando por que esses horários são os melhores.
`;

    // 7. Chama a IA do Gemini
    const result = await model.generateContent(context);
    const aiAnalysis = result.response.text();

    // 8. Retorna resultado
    return {
      suggestedSlots: availableSlots.slice(0, 3),
      aiAnalysis,
      bestSlot: availableSlots[0],
    };
  }

  /**
   * Verifica se um horário específico está disponível
   */
  async checkAvailability(
    doctorId: string,
    requestedDate: Date
  ): Promise<{ available: boolean; reason?: string }> {
    const doctor = await this.getDoctorAvailability(doctorId);
    
    const dayOfWeek = requestedDate.getDay();
    if (
      dayOfWeek < doctor.availableFromWeekDay ||
      dayOfWeek > doctor.availableToWeekDay
    ) {
      return {
        available: false,
        reason: "Médico não atende neste dia da semana",
      };
    }

    // Verifica hora
    const requestedTime = `${requestedDate.getHours().toString().padStart(2, '0')}:${requestedDate.getMinutes().toString().padStart(2, '0')}`;
    if (
      requestedTime < doctor.availableFromTime ||
      requestedTime >= doctor.availableToTime
    ) {
      return {
        available: false,
        reason: `Médico atende das ${doctor.availableFromTime} às ${doctor.availableToTime}`,
      };
    }

    // Verifica conflitos
    const existingAppointments = await this.getExistingAppointments(
      doctorId,
      requestedDate,
      new Date(requestedDate.getTime() + 30 * 60000)
    );

    if (existingAppointments.length > 0) {
      return {
        available: false,
        reason: "Já existe um agendamento neste horário",
      };
    }

    return { available: true };
  }

  private getDayName(day: number): string {
    const days = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
    return days[day];
  }

  private getTimeSlotLabel(slot: string): string {
    const labels = {
      morning: "Manhã",
      afternoon: "Tarde",
      evening: "Noite",
    };
    return labels[slot as keyof typeof labels];
  }
}

// Exporta instância única
export const appointmentSchedulerAI = new AppointmentSchedulerAI();