import { NextRequest, NextResponse } from "next/server";

import { appointmentSchedulerAI } from "@/lib/ai/appointment-scheduler";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clinicId, doctorId, patientId, preferredDate, preferredTimeSlot } = body;

    // Validações
    if (!clinicId || !doctorId || !patientId) {
      return NextResponse.json(
        { error: "Dados obrigatórios faltando" },
        { status: 400 }
      );
    }

    // Chama o serviço de IA
    const result = await appointmentSchedulerAI.suggestBestAppointment({
      clinicId,
      doctorId,
      patientId,
      preferredDate: preferredDate ? new Date(preferredDate) : undefined,
      preferredTimeSlot,
    });

    return NextResponse.json({
      success: true,
      data: {
        suggestedSlots: result.suggestedSlots.map(slot => ({
          start: slot.start.toISOString(),
          end: slot.end.toISOString(),
          score: slot.score,
        })),
        aiAnalysis: result.aiAnalysis,
        bestSlot: {
          start: result.bestSlot.start.toISOString(),
          end: result.bestSlot.end.toISOString(),
          score: result.bestSlot.score,
        },
      },
    });
  } catch (error: any) {
    console.error("Erro ao sugerir horários:", error);
    return NextResponse.json(
      { error: error.message || "Erro ao processar solicitação" },
      { status: 500 }
    );
  }
}

// Endpoint para verificar disponibilidade de um horário específico
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    const dateStr = searchParams.get("date");

    if (!doctorId || !dateStr) {
      return NextResponse.json(
        { error: "doctorId e date são obrigatórios" },
        { status: 400 }
      );
    }

    const result = await appointmentSchedulerAI.checkAvailability(
      doctorId,
      new Date(dateStr)
    );

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Erro ao verificar disponibilidade:", error);
    return NextResponse.json(
      { error: error.message || "Erro ao verificar disponibilidade" },
      { status: 500 }
    );
  }
}